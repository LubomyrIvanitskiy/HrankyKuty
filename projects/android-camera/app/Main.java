package ua.hranky.tourcam;
import android.app.*;
import android.os.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.hardware.*;
import android.hardware.camera2.*;
import android.hardware.camera2.params.StreamConfigurationMap;
import android.location.*;
import android.media.*;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Size;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.text.SimpleDateFormat;
import static android.Manifest.permission.*;
import static java.lang.Math.*;

public class Main extends Activity implements SurfaceHolder.Callback,SensorEventListener,LocationListener {
 final Handler h=new Handler(Looper.getMainLooper());
 SensorManager sensors;LocationManager loc;CameraManager cm;
 SurfaceView preview;TextView status,clock,info;Button record,place,mark,share;
 CameraDevice device;CameraCaptureSession session;MediaRecorder rec;ParcelFileDescriptor fd;
 Size size;int orientation,gen;boolean realtime,active,ready,running,starting,village=true,busy,asking;
 Location fix;double yaw,pitch;long poseTime,zero,startCall;int quality;
 String source="";long asked;
 String name;Uri movie;Tour tour;ArrayList<Uri> files=new ArrayList<>();
 final int mint=0xff7deaca,red=0xffff876f,base=0xff102626;
 int dp(int v){return round(v*getResources().getDisplayMetrics().density);}
 LinearLayout box(int dir){LinearLayout l=new LinearLayout(this);l.setOrientation(dir);l.setGravity(Gravity.CENTER);return l;}
 void color(TextView b,int c){GradientDrawable g=new GradientDrawable();g.setColor(c);g.setCornerRadius(dp(16));b.setBackground(g);}
 TextView label(LinearLayout l,String s,int sz,int c){TextView v=new TextView(this);v.setText(s);v.setTextColor(c);v.setTextSize(sz);v.setGravity(Gravity.CENTER);v.setPadding(dp(4),dp(4),dp(4),dp(4));l.addView(v,-1,-2);return v;}
 Button btn(LinearLayout l,String s,View.OnClickListener action){
  Button b=new Button(this);b.setAllCaps(false);b.setText(s);b.setTextSize(15);b.setTextColor(Color.WHITE);b.setPadding(0,0,0,0);color(b,0xff244340);
  LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,dp(44));p.setMargins(0,dp(3),0,dp(3));l.addView(b,p);b.setOnClickListener(action);return b;
 }
 public void onCreate(Bundle b){
  super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  sensors=getSystemService(SensorManager.class);loc=getSystemService(LocationManager.class);cm=getSystemService(CameraManager.class);
  LinearLayout root=box(0);root.setBackgroundColor(base);
  root.setOnApplyWindowInsetsListener((v,w)->{v.setPadding(w.getSystemWindowInsetLeft(),w.getSystemWindowInsetTop(),w.getSystemWindowInsetRight(),w.getSystemWindowInsetBottom());return w;});
  FrameLayout stage=new FrameLayout(this);stage.setBackgroundColor(Color.BLACK);root.addView(stage,new LinearLayout.LayoutParams(0,-1,1));
  preview=new SurfaceView(this);stage.addView(preview,new FrameLayout.LayoutParams(-1,-1,Gravity.CENTER));preview.getHolder().addCallback(this);
  LinearLayout top=box(1);top.setBackgroundColor(0xa0001315);status=label(top,"Пошук GPS…",14,mint);stage.addView(top,new FrameLayout.LayoutParams(-1,-2,Gravity.TOP));
  LinearLayout bottom=box(1);bottom.setBackgroundColor(0xb0001315);info=label(bottom,"Почекай на точний GPS  •  Запис без звуку",14,Color.WHITE);stage.addView(bottom,new FrameLayout.LayoutParams(-1,-2,Gravity.BOTTOM));
  ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);root.addView(scroll,new LinearLayout.LayoutParams(dp(182),-1));
  LinearLayout panel=box(1);panel.setPadding(dp(10),dp(4),dp(10),dp(4));scroll.addView(panel);
  label(panel,"ГРАНКИ   /   КАМЕРА",12,mint);
  clock=label(panel,"00:00",28,Color.WHITE);clock.setTypeface(Typeface.MONOSPACE);
  place=btn(panel,"Гранки-Кути",v->{village=!village;place.setText(village?"Гранки-Кути":"Новий Розділ");});
  record=btn(panel,"●  Запис",v->{if(running)finishClip();else if(!starting&&!busy){if(!granted(CAMERA))permissions();else if(device==null)open();else if(sure())begin();}});
  record.setTextColor(base);record.setTextSize(18);record.getLayoutParams().height=dp(62);color(record,mint);
  mark=btn(panel,"＋  Позначка",v->{if(running){tour.events.add(new double[]{time()});mark.setText("Позначок · "+tour.events.size());}});
  share=btn(panel,"Поділитися",v->send());
  setContentView(root);controls();
  stage.addOnLayoutChangeListener((v,l,t,r,d,a,e,f,g)->fit());
  if(!granted(CAMERA)||!granted(ACCESS_FINE_LOCATION))permissions();
 }
 boolean granted(String p){return checkSelfPermission(p)==PackageManager.PERMISSION_GRANTED;}
 void permissions(){asking=true;requestPermissions(new String[]{CAMERA,ACCESS_COARSE_LOCATION,ACCESS_FINE_LOCATION},1);}
 public void onRequestPermissionsResult(int n,String[] p,int[] r){super.onRequestPermissionsResult(n,p,r);asking=false;if(active)connect();}
 void controls(){
  record.setText(busy?"Зберігаю…":starting?"Старт…":running?"■  Стоп":!granted(CAMERA)?"Дати доступ":device==null?"Камера":"●  Запис");
  color(record,running?red:mint);record.setEnabled(!busy&&!starting);
  place.setEnabled(!running&&!starting&&!busy);mark.setEnabled(running);share.setEnabled(!files.isEmpty()&&!running&&!starting&&!busy);
  for(Button b:new Button[]{mark,share,place})b.setAlpha(b.isEnabled()?1f:.4f);
 }
 boolean sharp(){return fix!=null&&now()-fix.getElapsedRealtimeNanos()<4000000000L&&fix.hasAccuracy()&&fix.getAccuracy()<=12;}
 // A film with a poor GPS lands on a wrong street, so the first press only warns.
 boolean sure(){
  if(sharp()||asked!=0&&now()-asked<8000000000L){asked=0;return true;}
  asked=now();info.setText("GPS ще неточний. Зачекай під відкритим небом на ±12 м. Натисни «Запис» ще раз, щоб знімати так.");return false;
 }
 long now(){return SystemClock.elapsedRealtimeNanos();}
 double time(){return (now()-zero)/1e9;}
 Runnable tick=new Runnable(){public void run(){
  if(!active)return;
  String gps=fix==null||now()-fix.getElapsedRealtimeNanos()>4000000000L?"GPS —":("GPS ±"+round(fix.getAccuracy())+" м");
  boolean ok=now()-poseTime<1000000000L&&poseTime!=0;
  status.setText(gps+"   •   "+(ok?"Азимут "+((round(toDegrees(yaw))+360)%360)+"°  /  нахил "+round(toDegrees(pitch))+"°"+(quality<2?"  ⚠":""):"Ракурс —"));
  status.setTextColor(sharp()?mint:red);
  if(running){long t=(long)max(0,time());clock.setText(String.format(Locale.US,"%02d:%02d",t/60,t%60));}
  h.postDelayed(this,300);
 }};
 public void onResume(){super.onResume();active=true;h.post(tick);if(!asking)connect();}
 void connect(){
  Sensor s=sensors.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
  if(s!=null)sensors.registerListener(this,s,20000);
  if(granted(ACCESS_FINE_LOCATION)){
   // Satellites only: the fused place also leans on Wi-Fi and cell towers, and in a village these can name another street.
   source=loc.getAllProviders().contains(LocationManager.GPS_PROVIDER)?LocationManager.GPS_PROVIDER:Build.VERSION.SDK_INT>=31?LocationManager.FUSED_PROVIDER:LocationManager.NETWORK_PROVIDER;
   try{
    loc.requestLocationUpdates(source,500,0,this);
    if(!loc.isProviderEnabled(source))info.setText("Увімкни геолокацію в налаштуваннях телефона");
   }catch(Exception e){info.setText("Телефон не дає GPS");}
  }
  else info.setText("Дозволь точне місцезнаходження для маршруту");
  open();
 }
 public void onPause(){
  active=false;h.removeCallbacks(tick);sensors.unregisterListener(this);loc.removeUpdates(this);close();super.onPause();
 }
 public void onLocationChanged(Location l){
  if(now()-l.getElapsedRealtimeNanos()>3000000000L)return;fix=l;if(running)gps(l);
 }
 void gps(Location l){
  double t=(l.getElapsedRealtimeNanos()-zero)/1e9;
  if(t>=-1.5)tour.gps.add(new double[]{max(0,t),l.getLongitude(),l.getLatitude(),l.hasAccuracy()?l.getAccuracy():999,l.hasSpeed()?l.getSpeed():-1});
 }
 public void onProviderEnabled(String p){}public void onProviderDisabled(String p){fix=null;}
 public void onStatusChanged(String p,int s,Bundle b){}
 public void onAccuracyChanged(Sensor s,int a){}
 long prev;
 public void onSensorChanged(SensorEvent e){
  float[] m=new float[9];SensorManager.getRotationMatrixFromVector(m,e.values);
  // Rear optical axis is device -Z, in east, magnetic north, up.
  yaw=atan2(-m[2],-m[5]);pitch=asin(max(-1,min(1,-m[8])));poseTime=e.timestamp;quality=e.accuracy;
  if(running&&poseTime>=zero&&poseTime-prev>=45000000L){
   tour.poses.add(new double[]{(poseTime-zero)/1e9,yaw,pitch,quality});prev=poseTime;
  }
 }
 public void surfaceCreated(SurfaceHolder s){ready=true;open();}
 public void surfaceDestroyed(SurfaceHolder s){ready=false;close();}
 public void surfaceChanged(SurfaceHolder s,int f,int w,int h){if(size!=null&&w==size.getWidth()&&h==size.getHeight()&&device!=null&&session==null&&!starting&&!running)configure(false);}
 void fit(){
  if(size==null)return;View parent=(View)preview.getParent();double k=min(parent.getWidth()/(double)size.getWidth(),parent.getHeight()/(double)size.getHeight());
  if(k>0){FrameLayout.LayoutParams p=(FrameLayout.LayoutParams)preview.getLayoutParams();int w=(int)round(size.getWidth()*k),h=(int)round(size.getHeight()*k);if(p.width!=w||p.height!=h)preview.setLayoutParams(new FrameLayout.LayoutParams(w,h,Gravity.CENTER));}
 }
 boolean opening,configuring;
 void open(){
  if(!active||!ready||device!=null||opening||!granted(CAMERA)||asking)return;
  try{
   for(String id:cm.getCameraIdList()){
    CameraCharacteristics c=cm.getCameraCharacteristics(id);
    if(!Integer.valueOf(1).equals(c.get(CameraCharacteristics.LENS_FACING)))continue;
    StreamConfigurationMap m=c.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
    List<Size> sizes=Arrays.asList(m.getOutputSizes(SurfaceHolder.class));size=null;
    for(Size z:m.getOutputSizes(MediaRecorder.class))if(sizes.contains(z)&&z.getWidth()<=1920&&z.getHeight()<=1080&&(size==null||z.getWidth()>size.getWidth()||z.getWidth()==size.getWidth()&&z.getHeight()>size.getHeight()))size=z;
    if(size==null)continue;
    orientation=c.get(CameraCharacteristics.SENSOR_ORIENTATION);
    realtime=Integer.valueOf(1).equals(c.get(CameraCharacteristics.SENSOR_INFO_TIMESTAMP_SOURCE));
    preview.getHolder().setFixedSize(size.getWidth(),size.getHeight());fit();
    int token=++gen;opening=true;
    cm.openCamera(id,new CameraDevice.StateCallback(){
     public void onOpened(CameraDevice d){if(token!=gen||!active){d.close();return;}opening=false;device=d;controls();if(preview.getHolder().getSurfaceFrame().width()==size.getWidth()&&preview.getHolder().getSurfaceFrame().height()==size.getHeight())configure(false);}
     public void onDisconnected(CameraDevice d){onError(d,0);}
     public void onError(CameraDevice d,int e){if(token==gen){close();info.setText("Камера недоступна · "+e);}d.close();}
    },h);return;
   }
   info.setText("Немає сумісної задньої камери");
  }catch(Exception e){opening=false;info.setText("Помилка камери · "+e.getClass().getSimpleName());}
 }
 void stopSession(){configuring=false;if(session!=null){session.close();session=null;}}
 boolean closing; void close(){closing=true;gen++;opening=false;if(running)finishClip();if(starting)cancel();stopSession();if(device!=null)device.close();device=null;closing=false;controls();}
 void configure(boolean video){
  if(configuring||device==null||!active)return;
  configuring=true;int token=gen;
  try{
   Surface view=preview.getHolder().getSurface();List<Surface> targets=new ArrayList<>();targets.add(view);if(video)targets.add(rec.getSurface());
   CaptureRequest.Builder b=device.createCaptureRequest(video?CameraDevice.TEMPLATE_RECORD:CameraDevice.TEMPLATE_PREVIEW);
   for(Surface s:targets)b.addTarget(s);
   device.createCaptureSession(targets,new CameraCaptureSession.StateCallback(){
    public void onConfigured(CameraCaptureSession s){
     if(gen!=token||video!=starting){s.close();return;}
     configuring=false;session=s;
     try{
      s.setRepeatingRequest(b.build(),video?new CameraCaptureSession.CaptureCallback(){
       public void onCaptureStarted(CameraCaptureSession s,CaptureRequest r,long ts,long frame){
        if(s!=session||!running||!waiting)return;
        if(realtime&&abs(ts-startCall)<1500000000L&&ts>=startCall){double dt=(ts-startCall)/1e9;for(double[] p:tour.gps)p[0]=max(0,p[0]-dt);for(double[] p:tour.poses)p[0]-=dt;for(double[] p:tour.events)p[0]=max(0,p[0]-dt);zero=ts;waiting=false;}
       }
      }:null,h);
      if(video){
       zero=startCall=now();rec.start();running=true;starting=false;waiting=realtime;
       if(fix!=null)gps(fix);info.setText("Запис  •  Ліміт 3,8 ГБ  •  Не згортай");controls();
      }
     }catch(Exception e){failure(video);}
    }
    public void onConfigureFailed(CameraCaptureSession s){if(token==gen)failure(video);}
   },h);
  }catch(Exception e){failure(video);}
 }
 boolean waiting;
 void failure(boolean v){stopSession();if(v){cancel();configure(false);}else close();info.setText("Камера не запустилася. Спробуй ще раз.");}
 Uri create(String n,String type)throws Exception{
  ContentValues v=new ContentValues();v.put("_display_name",n);v.put("mime_type",type);v.put("relative_path","Download/HrankyKuty");v.put("is_pending",1);
  Uri u=getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,v);if(u==null)throw new IOException();return u;
 }
 void publish(Uri u){ContentValues v=new ContentValues();v.put("is_pending",0);if(getContentResolver().update(u,v,null,null)!=1)throw new IllegalStateException();}
 void discard(Uri u){if(u!=null)try{getContentResolver().delete(u,null,null);}catch(Exception ignored){}}
 void begin(){
  if(configuring||session==null){info.setText("Зачекай на камеру");return;}
  starting=true;controls();stopSession();tour=new Tour();tour.provider=source;mark.setText("＋  Позначка");
  try{
   name=new SimpleDateFormat("'HK_'yyyyMMdd_HHmmss_SSS",Locale.US).format(new Date());
   movie=create(name+".mp4","video/mp4");fd=getContentResolver().openFileDescriptor(movie,"rw");
   rec=new MediaRecorder();rec.setVideoSource(MediaRecorder.VideoSource.SURFACE);rec.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
   rec.setVideoSize(size.getWidth(),size.getHeight());rec.setVideoFrameRate(30);rec.setVideoEncodingBitRate(size.getWidth()>=1920?9000000:5500000);
   rec.setVideoEncoder(MediaRecorder.VideoEncoder.H264);rec.setOrientationHint((orientation-getWindowManager().getDefaultDisplay().getRotation()*90+360)%360);
   rec.setOutputFile(fd.getFileDescriptor());rec.setMaxFileSize(3900000000L);
   rec.setOnInfoListener((m,what,extra)->{if(m==rec&&running&&(what==802||what==801))finishClip();});
   rec.setOnErrorListener((m,w,e)->{if(m==rec&&running)finishClip();});
   rec.prepare();configure(true);
  }catch(Exception e){failure(true);}
 }
 void release(){if(rec!=null)rec.release();rec=null;if(fd!=null)try{fd.close();}catch(Exception ignored){}fd=null;}
 void cancel(){starting=false;release();discard(movie);movie=null;controls();}
 void finishClip(){
  running=false;busy=true;controls();stopSession();
  try{rec.stop();}catch(Exception e){busy=false;cancel();info.setText("Не вдалося завершити відео. Перевір місце й тривалість.");if(active&&ready&&!closing)configure(false);return;}
  release();final Uri clip=movie;movie=null;final Tour data=tour;final String id=name;final boolean area=village;
  if(active&&ready&&!closing)configure(false);
  new Thread(()->save(clip,data,id,area)).start();
 }
 void save(Uri clip,Tour data,String id,boolean area){
  ArrayList<Uri> result=new ArrayList<>();String msg="Помилка збереження";Uri side=null;
  try{
   result.add(clip);msg="Помилка формування туру";
   long bytes;try(ParcelFileDescriptor f=getContentResolver().openFileDescriptor(clip,"r")){bytes=f.getStatSize();}
   MediaMetadataRetriever meta=new MediaMetadataRetriever();double seconds;
   try{meta.setDataSource(this,clip);seconds=Long.parseLong(meta.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION))/1000.;}finally{meta.release();}
   double dec=0;
   if(!data.gps.isEmpty()){double[] g=data.gps.get(0);dec=toRadians(new GeomagneticField((float)g[2],(float)g[1],0,System.currentTimeMillis()).getDeclination());}
   org.json.JSONObject obj=data.build(id+".mp4",bytes,seconds,area,dec);
   obj.put("schema","hranky-tour-v1");
   byte[] json=obj.toString().getBytes("UTF-8");
   try{
    side=create(id+".zip","application/zip");
    Pack.write(getContentResolver().openOutputStream(side),()->getContentResolver().openInputStream(clip),id+".mp4",bytes,json);
    long zipped;try(ParcelFileDescriptor f=getContentResolver().openFileDescriptor(side,"r")){zipped=f.getStatSize();}
    if(zipped<bytes+json.length+100)throw new IOException();
    publish(side);result.clear();result.add(side);side=null;discard(clip);
    msg="ZIP · Download/HrankyKuty  •  "+obj.getJSONArray("points").length()+" точок  •  "+obj.getJSONObject("ride").getJSONArray("keys").length()+" ракурсів";
   }catch(Exception packError){
    discard(side);side=null;publish(clip);msg="MP4 збережено, помилка JSON";
    side=create(id+".json","application/json");
    try(OutputStream out=getContentResolver().openOutputStream(side)){out.write(json);}
    publish(side);result.add(side);side=null;
    msg="Не вдалося створити ZIP. Збережено MP4 та JSON окремо";
   }
  }catch(Exception e){discard(side);try{publish(clip);msg="Збережено тільки MP4";}catch(Exception ignored){}msg+=" · "+e.getClass().getSimpleName();}
  final String notice=msg;runOnUiThread(()->{files=result;busy=false;info.setText(notice);controls();});
 }
 void send(){
  if(files.size()==1){
   Uri u=files.get(0);
   Intent one=new Intent(Intent.ACTION_SEND).setType(getContentResolver().getType(u)).putExtra(Intent.EXTRA_STREAM,u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
   one.setClipData(ClipData.newUri(getContentResolver(),"Тур",u));startActivity(Intent.createChooser(one,"Передати тур"));return;
  }
  Intent i=new Intent(Intent.ACTION_SEND_MULTIPLE).setType("*/*").putParcelableArrayListExtra(Intent.EXTRA_STREAM,files).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
  ClipData c=ClipData.newUri(getContentResolver(),"Тур",files.get(0));for(int j=1;j<files.size();j++)c.addItem(new ClipData.Item(files.get(j)));i.setClipData(c);startActivity(Intent.createChooser(i,"Передати тур"));
 }
}
