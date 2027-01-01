package ua.hranky.tourcam;
import java.util.zip.*;
import java.io.*;
class Pack {
 interface Source { InputStream open() throws IOException; }
 static void header(ZipOutputStream z,String name,long length,long crc)throws IOException{
  ZipEntry entry=new ZipEntry(name);entry.setMethod(ZipEntry.STORED);entry.setSize(length);
  entry.setCompressedSize(length);entry.setCrc(crc);z.putNextEntry(entry);
 }
 static void write(OutputStream out,Source src,String name,long length,byte[] json)throws IOException{
  try(ZipOutputStream zip=new ZipOutputStream(new BufferedOutputStream(out,262144))){
   CRC32 crc=new CRC32();crc.update(json);
   header(zip,"tour.json",json.length,crc.getValue());zip.write(json);zip.closeEntry();
   crc.reset();byte[] buf=new byte[262144];int n;
   try(InputStream in=src.open()){while((n=in.read(buf))!=-1)crc.update(buf,0,n);}
   header(zip,name,length,crc.getValue());
   try(InputStream in=src.open()){while((n=in.read(buf))!=-1)zip.write(buf,0,n);}
   zip.closeEntry();
  }
 }
}
