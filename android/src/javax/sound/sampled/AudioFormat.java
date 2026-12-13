package javax.sound.sampled;

import java.util.HashMap;
import java.util.Map;

/** Minimal AudioFormat shim so the bundled pure-Java LAME port can run on Android. */
public class AudioFormat {
  public static class Encoding {
    public static final Encoding PCM_SIGNED = new Encoding("PCM_SIGNED");
    public static final Encoding PCM_UNSIGNED = new Encoding("PCM_UNSIGNED");
    public static final Encoding PCM_FLOAT = new Encoding("PCM_FLOAT");
    private final String name;
    public Encoding(String name) { this.name = name; }
    public String toString() { return name; }
    public boolean equals(Object other) {
      return other instanceof Encoding && name.equals(((Encoding) other).name);
    }
    public int hashCode() { return name.hashCode(); }
  }

  public static final Encoding PCM_SIGNED = Encoding.PCM_SIGNED;
  public static final Encoding PCM_UNSIGNED = Encoding.PCM_UNSIGNED;
  public static final Encoding PCM_FLOAT = Encoding.PCM_FLOAT;

  private final Encoding encoding;
  private final float sampleRate;
  private final int sampleSizeInBits;
  private final int channels;
  private final int frameSize;
  private final float frameRate;
  private final boolean bigEndian;
  private final Map<String, Object> properties = new HashMap<String, Object>();

  public AudioFormat(float sampleRate, int sampleSizeInBits, int channels, boolean signed, boolean bigEndian) {
    this(signed ? PCM_SIGNED : PCM_UNSIGNED, sampleRate, sampleSizeInBits, channels,
        (sampleSizeInBits + 7) / 8 * channels, sampleRate, bigEndian);
  }

  public AudioFormat(Encoding encoding, float sampleRate, int sampleSizeInBits, int channels,
      int frameSize, float frameRate, boolean bigEndian) {
    this.encoding = encoding;
    this.sampleRate = sampleRate;
    this.sampleSizeInBits = sampleSizeInBits;
    this.channels = channels;
    this.frameSize = frameSize;
    this.frameRate = frameRate;
    this.bigEndian = bigEndian;
  }

  public Encoding getEncoding() { return encoding; }
  public float getSampleRate() { return sampleRate; }
  public int getSampleSizeInBits() { return sampleSizeInBits; }
  public int getChannels() { return channels; }
  public int getFrameSize() { return frameSize; }
  public float getFrameRate() { return frameRate; }
  public boolean isBigEndian() { return bigEndian; }
  public Map<String, Object> properties() { return properties; }
  public Object getProperty(String key) { return properties.get(key); }
}
