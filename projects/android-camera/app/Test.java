package ua.hranky.tourcam;
class Test {
 public static void main(String[] args)throws Exception{
  Tour t=new Tour();
  for(int i=0;i<20;i++)t.gps.add(new double[]{i,24.164+Math.min(i,12)*.0001,49.472,5,i<=12?7:0});
  for(int i=0;i<400;i++)t.poses.add(new double[]{i*.05,Math.PI/2,.25,3});
  t.events.add(new double[]{4.4});
  System.out.println(t.build("test.mp4",12345,20,true,0));
  // A wrong start 300 m away, then the same walk: the wrong part must not reach the route.
  Tour j=new Tour();
  for(int i=0;i<40;i++)j.gps.add(new double[]{i,24.164+i*.0001,49.472+(i<9||i==20?.0027:0),5,7});
  if(Tour.steady(j.gps).size()!=30)throw new Exception("jumps "+Tour.steady(j.gps).size());
  org.json.JSONArray p=j.build("jump.mp4",12345,40,true,0).getJSONArray("points");
  for(int i=0;i<p.length();i++)if(Math.abs(p.getJSONArray(i).getDouble(1))>1)throw new Exception("a jump in the route");
  System.out.println(new Tour().build("empty.mp4",12345,4,false,0));
 }
}
