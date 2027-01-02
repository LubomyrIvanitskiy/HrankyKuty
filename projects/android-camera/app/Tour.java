package ua.hranky.tourcam;
import java.util.*;
import org.json.*;
import static java.lang.Math.*;

class Tour {
 // rows: elapsed s,longitude,latitude,accuracy,speed; elapsed s,azimuth,elevation,accuracy
 final List<double[]> gps=new ArrayList<>(), poses=new ArrayList<>(), events=new ArrayList<>();
 String provider="";
 static double wrap(double a){return atan2(sin(a),cos(a));}
 static double dist(double[] a,double[] b){return hypot(a[0]-b[0],a[1]-b[1]);}
 // A phone can name a wrong place for a while, then jump to the right one. Nothing drives that fast, so the track is cut at
 // such jumps, and the longest chain of pieces that fit each other stays. docs/street/core.js does the same.
 static boolean reached(double[] a,double[] b){
  double dt=b[0]-a[0],v=max(a[4],b[4]),top=v<0||dt>5?40:min(40,v*1.5+5);
  return hypot((b[1]-a[1])*cos(toRadians(a[2]))*111320,(b[2]-a[2])*111180)<=top*dt+min(15,(a[3]+b[3])/2);
 }
 static List<double[]> steady(List<double[]> rows){
  List<List<double[]>> runs=new ArrayList<>();
  for(double[] r:rows){
   List<double[]> q=runs.isEmpty()?null:runs.get(runs.size()-1);
   if(q==null||!reached(q.get(q.size()-1),r))runs.add(q=new ArrayList<>());
   q.add(r);
  }
  int n=runs.size(),end=-1;int[] best=new int[n],from=new int[n];
  for(int i=0;i<n;i++){
   int own=runs.get(i).size();best[i]=own;from[i]=-1;
   for(int j=max(0,i-200);j<i;j++){List<double[]> q=runs.get(j);if(best[j]+own>best[i]&&reached(q.get(q.size()-1),runs.get(i).get(0))){best[i]=best[j]+own;from[i]=j;}}
   if(end<0||best[i]>best[end])end=i;
  }
  LinkedList<double[]> out=new LinkedList<>();
  for(int i=end;i>=0;i=from[i])out.addAll(0,runs.get(i));
  return out;
 }
 static double round5(double x){return round(x*100000)/100000.;}
 static JSONArray row(Object... a){JSONArray r=new JSONArray(); for(Object x:a)r.put(x);return r;}
 static JSONArray array(List<double[]> rows){JSONArray out=new JSONArray();for(double[] a:rows){JSONArray r=new JSONArray();for(double x:a)r.put((Object)x);out.put(r);}return out;}
 static double[] at(List<double[]> p,double s,int i){
  while(i>1&&p.get(i-1)[2]>s)i--;
  while(i<p.size()-1&&p.get(i)[2]<s)i++;
  double[] a=p.get(i-1),b=p.get(i);double k=max(0,min(1,(s-a[2])/(b[2]-a[2])));
  return new double[]{a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k};
 }
 JSONObject build(String name,long bytes,double duration,boolean village,double declination)throws Exception{
  JSONArray points=new JSONArray(),marks=new JSONArray(),keys=new JSONArray(),shots=new JSONArray();
  List<double[]> path=new ArrayList<>(),anchors=new ArrayList<>();
  double total=0;
  List<double[]> good=new ArrayList<>();
  for(double[] g:gps)if(g[0]>=0&&g[0]<=duration&&g[3]<=25&&(good.isEmpty()||g[0]>good.get(good.size()-1)[0]))good.add(g);
  for(double[] g:steady(good)){
   double t=g[0],x=(g[1]-24.164)*74100,z=(g[2]-49.472)*111180;
   if(abs(x)>20000||abs(z)>20000)continue;
   double[] p={round5(x),round5(z),total};
   double d=path.isEmpty()?0:dist(path.get(path.size()-1),p);
   if(path.isEmpty()||d>=max(2,min(8,g[3]*.4))&&!(g[4]>=0&&g[4]<.45&&d<max(5,g[3]))){
    total+=d;p[2]=total;path.add(p);
   }
   anchors.add(new double[]{t,total});
  }
  if(total>0){
   for(double[] p:path){p[2]/=total;points.put(row(p[0],p[1],JSONObject.NULL));}
   for(double[] a:anchors){a[1]/=total;if(a[0]>0&&a[0]<duration)marks.put(row(a[0],a[1]));}
   anchors.add(0,new double[]{0,0});anchors.add(new double[]{duration,1});
   int j=1,i=1,event=0;
   double prior=0,delta=min(.02,4/total),next=0,step=max(.1,duration/39000);
   for(double[] q:poses){
    double t=q[0];if(t<next||t>duration)continue;next=t+step;
    while(j<anchors.size()-1&&anchors.get(j)[0]<=t)j++;
    double[] a=anchors.get(j-1),b=anchors.get(j);
    double s=a[1]+(b[1]-a[1])*(t-a[0])/max(1e-9,b[0]-a[0]);
    while(i<path.size()-1&&path.get(i)[2]<s)i++;
    double[] l=at(path,s-delta,i),r=at(path,s+delta,i);
    double yaw=q[1]+declination-atan2(r[0]-l[0],r[1]-l[1]);
    while(event<events.size()&&events.get(event)[0]<=t){
     double when=events.get(event++)[0];
     double[] pos=at(path,s,i);
     if(shots.length()==0||shots.getJSONArray(shots.length()-1).getDouble(0)<when)
      shots.put(row(when,round5(pos[0]),round5(pos[1]),round5(wrap(q[1]+declination)),round5(q[2])));
    }
    prior+=wrap(yaw-prior);keys.put(row(t,round5(prior),round5(q[2])));
   }
  }
  JSONObject ride=new JSONObject().put("village",village).put("kind","video").put("marks",marks).put("keys",keys)
   .put("year",Calendar.getInstance().get(Calendar.YEAR)).put("shots",shots).put("houses",new JSONArray());
  return new JSONObject().put("title",name).put("duration",duration).put("points",points).put("ride",ride)
   .put("original",new JSONObject().put("name",name).put("size",bytes))
   .put("capture",new JSONObject().put("declinationRad",declination).put("gps_provider",provider).put("gps_s_lon_lat_accuracyM_speedMps",array(gps))
    .put("orientation_s_magneticYawRad_pitchUpRad_accuracy",array(poses)).put("bookmarks_s",array(events)));
 }
}
