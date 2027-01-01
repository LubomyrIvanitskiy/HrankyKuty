package ua.hranky.tourcam;
import java.util.*;
import org.json.*;
import static java.lang.Math.*;

class Tour {
 // rows: elapsed s,longitude,latitude,accuracy,speed; elapsed s,azimuth,elevation,accuracy
 final List<double[]> gps=new ArrayList<>(), poses=new ArrayList<>(), events=new ArrayList<>();
 static double wrap(double a){return atan2(sin(a),cos(a));}
 static double dist(double[] a,double[] b){return hypot(a[0]-b[0],a[1]-b[1]);}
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
  double total=0,last=-1;
  for(double[] g:gps){
   double t=g[0],x=(g[1]-24.164)*74100,z=(g[2]-49.472)*111180;
   if(t<0||t>duration||t<=last||abs(x)>20000||abs(z)>20000||g[3]>25)continue;
   double[] p={round5(x),round5(z),total};
   double d=path.isEmpty()?0:dist(path.get(path.size()-1),p);
   if(path.isEmpty()||d>=max(2,min(8,g[3]*.4))&&!(g[4]>=0&&g[4]<.45&&d<max(5,g[3]))){
    total+=d;p[2]=total;path.add(p);
   }
   anchors.add(new double[]{t,total});last=t;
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
   .put("capture",new JSONObject().put("declinationRad",declination).put("gps_s_lon_lat_accuracyM_speedMps",array(gps))
    .put("orientation_s_magneticYawRad_pitchUpRad_accuracy",array(poses)).put("bookmarks_s",array(events)));
 }
}
