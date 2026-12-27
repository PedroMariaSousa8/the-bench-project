// Derived from osm.cpp, exporting direct OSM tags and freguesia relations.
// Run: clang++ -O3 -std=c++17 features.cpp -lz -o features
// ./features portugal-261225.osm.pbf > features.raw.json
#include <map>
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <fstream>
#include <iostream>
#include <limits>
#include <stdexcept>
#include <string>
#include <string_view>
#include <unordered_map>
#include <vector>
#include <zlib.h>

using namespace std;
using Id = int64_t;
using Text = string_view;
constexpr double W=-9.51, S=38.67, E=-9.295, N=38.792;
struct P { double x=0, y=0; };
int code(P p) {
    return (p.x<W?1:p.x>E?2:0) | (p.y<S?4:p.y>N?8:0);
}
struct Way { Id id; vector<Id> refs; };
vector<Way> ways;
using Fields=map<string,string>;
unordered_map<Id,Fields> fields;
struct POI {Id id;P p;Fields tags;};
vector<POI> nodes;
map<string,vector<Id>> parish;
map<string,Id> parishIds;

unordered_map<Id,P> inside;
struct Request { Id id; P p; };
vector<Request> clipPoints;
struct Block { Id last; streamoff position; };
vector<Block> nodeBlocks;

// Store only changes in the 4-bit Cohen-Sutherland outcode, with a small
// directory per 4096-ID page. No country-wide coordinate table is needed.
struct Regions {
    vector<uint64_t> runs;
    vector<uint32_t> pages;
    Id last=0;
    void append(Id id, int c) {
        if(id<=last || id>(1LL<<37)) throw runtime_error("Expected nodes sorted by positive ID");
        last=id;
        if(!runs.empty() && (runs.back() & 15)==uint64_t(c)) return;
        size_t page=id>>12;
        if(page>=pages.size()) pages.resize(page+1, runs.size());
        runs.push_back((uint64_t(id)<<4)|c);
    }
    int get(Id id) const {
        if(id<=0 || id>last) return 0; // Missing references must not be used to discard geometry.
        size_t pg=id>>12;
        if (pg>=pages.size()) return runs.back()&15;
        size_t a=pages[pg], b=pg+1<pages.size()?pages[pg+1]:runs.size();
        uint64_t key=uint64_t(id)<<4 | 15;
        while(a<b) {
            size_t m=(a+b)/2;
            if(runs[m]>key) b=m; else a=m+1;
        }
        return a?runs[a-1]&15:0;
    }
} regions;

// Small protobuf wire reader. Unknown scalar and length-delimited fields
// can be skipped without building an object tree for the whole blob.
struct PB {
    const unsigned char *p,*end;
    PB(Text s):p((const unsigned char*)s.data()),end(p+s.size()){}
    explicit operator bool() const { return p<end; }
    uint64_t num(){
        uint64_t n=0;
        for(unsigned shift=0; shift<64 && p<end;shift+=7) {
            unsigned c=*p++;
            n |= uint64_t(c&127)<<shift;
            if(c<128) return n;
        }
        throw runtime_error("Invalid protobuf integer");
    }
    Id sint(){ auto n=num(); return Id(n>>1)^-Id(n&1); }
    Text take(size_t n) {
        if(n>size_t(end-p)) throw runtime_error("Truncated protobuf field");
        auto q=p; p+=n; return Text((const char*)q,n);
    }
    Text bytes(){ return take(num()); }
    void skip(unsigned tag){
        switch(tag&7) {
            case 0:num();break;
            case 1:take(8);break;
            case 2:bytes();break;
            case 5:take(4);break;
            default:throw runtime_error("Unsupported wire type");
        }
    }
};

struct Tags {
    Fields tags;
    void put(Text k,Text v){
        static const unordered_map<Text,bool> keep=[]{
           unordered_map<Text,bool> result;
           for(auto n:{"name","admin_level","boundary","building","building:levels","amenity","public_transport","healthcare","shop","office","landuse","leisure","highway","foot","footway","access","cycleway","railway","waterway","natural","width","incline","surface","barrier","bridge","tunnel","sidewalk","sidewalk:both","sidewalk:left","sidewalk:right","service","wheelchair","motor_vehicle","vehicle","crossing","backrest","smoothness","area","lit","man_made","ele","kerb","covered","access:conditional","foot:conditional","motorcar","ford","steps","indoor","bench","seat","seating","seats","check_date","source","survey:date","check_date:bench","check_date:amenity","source:date","start_date","disused:amenity","removed:amenity","covered","shelter","man_made","tourism","amenity:bench","bench:backrest","bench:length","armrest","material"}) result[n]=true;
           return result;
        }();
        if(keep.count(k))tags[string(k)]=string(v);
    }
};

struct Decoder {
    vector<Text> table, groups;
    Id gran, lat0, lon0;
    size_t cursor=0;
    bool again=false;
    void relation(PB b) {
        Id id=0; Text keys,values,roles,members,types;
        while(b) {
            unsigned h=b.num();
            switch(h) {
                case 8:id=b.num();break;
                case 18:keys=b.bytes();break;
                case 26:values=b.bytes();break;
                case 66:roles=b.bytes();break;
                case 74:members=b.bytes();break;
                case 82:types=b.bytes();break;
                default:b.skip(h);
            }
        }
        Text level, name, kind;
        PB k(keys),v(values);
        while(k) {
            auto key=table.at(k.num()), val=table.at(v.num());
            if(key=="name") name=val;
            if(key=="admin_level") level=val;
            if(key=="boundary") kind=val;
        }
        if(kind!="administrative"||level!="8") return;
        if(name.find("Alcabideche")==Text::npos && name.find("Domingos de Rana")==Text::npos && name.find("Carcavelos")==Text::npos && name.find("Estoril")==Text::npos) return;
        parishIds[string(name)]=id;
        PB rs(roles),ms(members),ts(types);
        Id member=0;
        while(ms){
            member+=ms.sint();
            auto role=table.at(rs.num());
            auto type=ts.num();
            if(role=="inner") throw runtime_error("Inner ring unsupported");
            if(type==1&&(role=="outer"||role.empty())) parish[string(name)].push_back(member);
        }
        cerr<<name<<" relation "<<id<<" with "<<parish.at(string(name)).size()<<" outer ways\n";
    }
    P position(Id lon,Id lat) const { return {(lon0+lon*gran)*1e-9,(lat0+lat*gran)*1e-9}; }
    Tags tags(Text keys,Text vals) {
        Tags t; PB k(keys),v(vals);
        while(k) {auto a=k.num(); auto b=v.num(); t.put(table.at(a),table.at(b));}
        return t;
    }
    void emitNode(Id id, P p,const Tags& t) {
        inside.emplace(id,p);
        if(!t.tags.empty()) nodes.push_back({id,p,t.tags});
    }
    void resolve(Id id,P p) {
        while(cursor<clipPoints.size()&&clipPoints[cursor].id<id) ++cursor;
        if(cursor<clipPoints.size()&&clipPoints[cursor].id==id) clipPoints[cursor++].p=p;
    }
    void node(PB b) {
        Id id=0,x=0,y=0; Text k,v;
        while(b) {
            unsigned h=b.num();
            switch(h) {
                case 8:id=b.sint();break;
                case 18:k=b.bytes();break;
                case 26:v=b.bytes();break;
                case 64:y=b.sint();break;
                case 72:x=b.sint();break;
                default:b.skip(h);
            }
        }
        P p=position(x,y);
        if(again) {resolve(id,p);return;}
        regions.append(id,code(p));
        if(!code(p)) emitNode(id,p,tags(k,v));
    }
    void dense(PB b) {
        Text a,bx,by,kv;
        while(b) {
            unsigned h=b.num();
            switch(h) {
                case 10:a=b.bytes();break;
                case 66:by=b.bytes();break;
                case 74:bx=b.bytes();break;
                case 82:kv=b.bytes();break;
                default:b.skip(h);
            }
        }
        Id id=0,x=0,y=0;
        PB ids(a),xs(bx),ys(by),pairs(kv);
        while(ids){
            id+=ids.sint();x+=xs.sint();y+=ys.sint();
            P p=position(x,y);
            if(again) {resolve(id,p);continue;}
            int c=code(p);
            regions.append(id,c);
            if(c) {
                if(pairs) while(pairs.num()) pairs.num();
            } else {
                Tags t;
                if(pairs) while(auto key=pairs.num()) t.put(table.at(key),table.at(pairs.num()));
                emitNode(id,p,t);
            }
        }
    }
    void way(PB b) {
        Id id=0; Text keys,values,refs;
        while(b) {
            unsigned h=b.num();
            switch(h) {
                case 8:id=b.num();break;
                case 18:keys=b.bytes();break;
                case 26:values=b.bytes();break;
                case 66:refs=b.bytes();break;
                default:b.skip(h);
            }
        }
        PB r(refs);
        Id cur=0;
        if(!r) return;
        int previous=regions.get(cur+=r.sint());
        bool possible=false;
        while(r){
            int next=regions.get(cur+=r.sint());
            if(!(previous & next)) { possible=true; break; }
            previous=next;
        }
        if(!possible) return;
        Tags t=tags(keys,values);
        if(t.tags.empty()) return;
        fields.emplace(id,std::move(t.tags));
        Way w{id,{}};
        cur=0;
        for(PB it(refs); it;) {
            cur+=it.sint(); w.refs.push_back(cur);
            if(!inside.count(cur)) clipPoints.push_back({cur,{NAN,NAN}});
        }
        ways.push_back(std::move(w));
    }
    void data(Text raw){
        groups.clear();table.clear();gran=100;lon0=lat0=0;
        PB b(raw);
        while(b) {
            unsigned h=b.num();
            switch(h) {
                case 10:{
                    PB strings(b.bytes());
                    if(!again) while(strings){
                        unsigned s=strings.num();
                        if(s==10) table.push_back(strings.bytes()); else strings.skip(s);
                    }
                    break;
                }
                case 18:groups.push_back(b.bytes());break;
                case 136:gran=b.num();break;
                case 152:lat0=b.num();break;
                case 160:lon0=b.num();break;
                default:b.skip(h);
            }
        }
        for(auto g:groups){
            PB group(g);
            while(group){
                unsigned h=group.num();
                if(h==34&&!again) relation(group.bytes());
                else if(h==10) node(group.bytes());
                else if(h==18) dense(group.bytes());
                else if(h==26&&!again) way(group.bytes());
                else group.skip(h);
            }
        }
    }
};
class File {
    ifstream input;
    string header, blob, raw;
    void read(string& s,size_t n){
        s.resize(n);
        if(!input.read(s.data(),n)) throw runtime_error("Truncated PBF file");
    }
public:
    File(const char* filename):input(filename,ios::binary){
        if(!input) throw runtime_error("Unable to open .osm.pbf");
    }
    streamoff offset(){return input.tellg();}
    void seek(streamoff pos){input.clear();input.seekg(pos);}
    bool next(Decoder& d) {
        unsigned char n[4];
        if(!input.read((char*)n,4)) {
            if(input.eof()&&!input.gcount()) return false;
            throw runtime_error("Invalid blob header");
        }
        size_t size=uint32_t(n[0])<<24|n[1]<<16|n[2]<<8|n[3];
        if(!size||size>65536) throw runtime_error("Invalid PBF header size");
        read(header,size);
        Text type;
        size_t length=0;
        for(PB h(header);h;){
            unsigned k=h.num();
            if(k==10) type=h.bytes();
            else if(k==24) length=h.num();
            else h.skip(k);
        }
        if(!length||length>64u*1024*1024) throw runtime_error("Invalid blob size");
        read(blob,length);
        if(type=="OSMHeader") return true;
        if(type!="OSMData") throw runtime_error("Unknown file type");
        Text bytes,zlib;
        unsigned long unpacked=0;
        for(PB b(blob);b;){
            unsigned h=b.num();
            if(h==10) bytes=b.bytes();
            else if(h==16) unpacked=b.num();
            else if(h==26) zlib=b.bytes();
            else b.skip(h);
        }
        if(!zlib.empty()) {
            if(!unpacked||unpacked>64u*1024*1024) throw runtime_error("Invalid raw blob size");
            raw.resize(unpacked);
            if(uncompress((Bytef*)raw.data(),&unpacked,(const Bytef*)zlib.data(),zlib.size())!=Z_OK||unpacked!=raw.size()) throw runtime_error("zlib decompression failed");
            bytes=raw;
        }
        if(bytes.empty()) throw runtime_error("Missing or unsupported blob encoding");
        d.data(bytes);
        return true;
    }
};
P lookup(Id id) {
    auto item=inside.find(id);
    if(item!=inside.end()) return item->second;
    auto it=lower_bound(clipPoints.begin(),clipPoints.end(),id,[](auto& a, Id b){return a.id<b;});
    if(it!=clipPoints.end()&&it->id==id) return it->p;
    return {NAN,NAN};
}
bool same(P a,P b){return abs(a.x-b.x)<1e-10 && abs(a.y-b.y)<1e-10;}
P intersection(P a,P b,int side) {
    if(side==1||side==2) {
        double x=side==1?W:E;
        return {x, a.y+(b.y-a.y)*((x-a.x)/(b.x-a.x))};
    }
    double y=side==4?S:N;
    return {a.x+(b.x-a.x)*((y-a.y)/(b.y-a.y)), y};
}
bool lineClip(P& a,P& b) {
    while(true) {
        int f=code(a),g=code(b);
        if(f&g) return false;
        if(!f&&!g) return !same(a,b);
        int h=f?f:g;
        (f?a:b)=intersection(a,b,h&-h);
    }
}
void jsonString(Text s) {
    putchar('"');
    for(unsigned char c:s){
        if(c==34||c==92) {putchar(92);putchar(c);}
        else if(c<32) printf("\\u%04x",unsigned(c));
        else putchar(c);
    }
    putchar('"');
}
void writeTags(const Fields& f){
    putchar('{'); bool next=false;
    for(auto& [key,value]:f){
        if(next)putchar(',');
        jsonString(key);putchar(':');jsonString(value);
        next=true;
    }
    putchar('}');
}
size_t fragments=0;
void emit(const Way& w, const vector<P>& pts){
    if(pts.size()<2) return;
    if(fragments++) putchar(',');
    printf("[%lld,", (long long)w.id);
    writeTags(fields.at(w.id)); printf(",[");
    bool comma=false;
    for(auto p:pts) {
        if(comma) putchar(',');
        printf("[%.7f,%.7f]",p.x,p.y);
        comma=true;
    }
    printf("]]");
}
void emitWay(const Way& w) {
    vector<P> pts;
    P previous=lookup(w.refs.front());
    for(size_t i=1;i<w.refs.size();i++){
        P a=previous,b=previous=lookup(w.refs[i]);
        if(!isfinite(a.x)||!isfinite(b.x)){emit(w,pts);pts.clear();continue;}
        if(!lineClip(a,b)) continue;
        if(!pts.empty()&&!same(pts.back(),a)){emit(w,pts);pts.clear();}
        if(pts.empty()) pts.push_back(a);
        pts.push_back(b);
    }
    emit(w,pts);
}
int main(int argc,char** argv) try {
    if(argc!=2) throw runtime_error("Usage: ./features FILE.osm.pbf");
    File file(argv[1]); Decoder decoder;
    inside.reserve(400000);
    size_t count=0;
    while(true) {
        auto pos=file.offset(); auto id=regions.last;
        if(!file.next(decoder)) break;
        if(regions.last!=id) nodeBlocks.push_back({regions.last,pos});
        if(++count%1000==0) cerr<<"Block "<<count<<", nodes in bounds "<<inside.size()<<", candidate ways "<<ways.size()<<"\n";
    }
    if(!regions.last) throw runtime_error("PBF contains no nodes");
    cerr<<inside.size()<<" retained nodes, "<<ways.size()<<" candidate ways, "<<regions.runs.size()<<" outcode runs\n";
    regions=Regions{};
    sort(clipPoints.begin(),clipPoints.end(),[](auto& a,auto& b){return a.id<b.id;});
    clipPoints.erase(unique(clipPoints.begin(),clipPoints.end(),[](auto& a,auto& b){return a.id==b.id;}),clipPoints.end());
    decoder.again=true;
    size_t reads=0;
    for(const Block& block:nodeBlocks){
        if(decoder.cursor==clipPoints.size()) break;
        if(clipPoints[decoder.cursor].id<=block.last){
            file.seek(block.position); file.next(decoder); ++reads;
        }
    }
    cerr<<"Clipping with "<<clipPoints.size()<<" extra edge references from "<<reads<<" blocks\n";
    printf("{\"parish\":[");
    size_t k=0;
    for(auto& [name,ids]:parish){
        if(k++)putchar(',');
        printf("[%lld,", (long long)parishIds.at(name));jsonString(name);printf(",[");
        for(size_t i=0;i<ids.size();i++)printf("%s%lld",i?",":"",(long long)ids.at(i));
        printf("]]");
    }
    printf("],\"nodes\":["); k=0;
    for(const auto& n:nodes) {
        if(k++) putchar(',');
        printf("[%lld,[%.7f,%.7f],", (long long)n.id,n.p.x,n.p.y);
        writeTags(n.tags);putchar(']');
    }
    printf("],\"ways\":[");
    for(auto& way:ways) emitWay(way);
    puts("]}");
    if(fflush(stdout)||ferror(stdout)) throw runtime_error("Write error");
    cerr<<nodes.size()<<" tagged nodes, "<<fragments<<" way fragments\n";
    return 0;
} catch(const exception& e) {cerr<<e.what()<<"\n";return 1;}
