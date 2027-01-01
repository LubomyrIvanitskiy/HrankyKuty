package ua.hranky.tourcam;
class Test {
 public static void main(String[] args)throws Exception{
  Tour t=new Tour();
  for(int i=0;i<20;i++)t.gps.add(new double[]{i,24.164+Math.min(i,12)*.0001,49.472,5,i<=12?7:0});
  for(int i=0;i<400;i++)t.poses.add(new double[]{i*.05,Math.PI/2,.25,3});
  t.events.add(new double[]{4.4});
  System.out.println(t.build("test.mp4",12345,20,true,0));
  System.out.println(new Tour().build("empty.mp4",12345,4,false,0));
 }
}
