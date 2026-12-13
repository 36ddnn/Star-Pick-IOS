import de.sciss.jump3r.lowlevel.LameEncoder;
import javax.sound.sampled.AudioFormat;
import java.io.*;
public class Bench {
  public static void main(String[] a) throws Exception {
    int sr=44100, ch=2, sec=30;
    AudioFormat fmt=new AudioFormat(sr,16,ch,true,false);
    LameEncoder enc=new LameEncoder(fmt,192,LameEncoder.CHANNEL_MODE_STEREO,LameEncoder.QUALITY_HIGH,false);
    byte[] pcm=new byte[8192*2]; // frames? 8192 bytes
    byte[] out=new byte[enc.getMP3BufferSize()];
    long t=System.currentTimeMillis();
    FileOutputStream f=new FileOutputStream(new File(a[0]));
    int totalFrames=sr*sec;
    int frames=0;
    while(frames<totalFrames){
      int n=Math.min(pcm.length/4, totalFrames-frames);
      for(int i=0;i<n*2;i++){ short v=(short)(Math.sin((frames+i/2)*0.05)*8000); pcm[i*2]=(byte)v; pcm[i*2+1]=(byte)(v>>8); }
      int w=enc.encodeBuffer(pcm,0,n*4,out); f.write(out,0,w); frames+=n;
    }
    int w=enc.encodeFinish(out); f.write(out,0,w); f.close(); enc.close();
    System.out.println("ms="+(System.currentTimeMillis()-t)+" size="+new File(a[0]).length());
  }
}
