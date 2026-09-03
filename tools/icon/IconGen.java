import java.awt.*;
import java.awt.font.GlyphVector;
import java.awt.geom.*;
import java.awt.image.*;
import java.io.*;
import javax.imageio.ImageIO;

/**
 * Draws the Sudoku launcher icon: a 3x3 grid on the app's accent blue, with the centre cell
 * highlighted the way a selected cell is highlighted in the game.
 *
 * Everything is expressed as a fraction of the canvas, so one drawing routine serves every
 * density, the adaptive-icon layers and the 1024px App Store asset.
 */
public class IconGen {

    static final Color BLUE_TOP = new Color(0x5B84F7);
    static final Color BLUE_BOTTOM = new Color(0x2B4FD8);
    static final Color DIGIT_ON_WHITE = new Color(0x2440B8);
    static final String FONT = "Helvetica Neue";

    /** Grid side as a fraction of the canvas, for icons whose whole canvas is visible. */
    static final double CONTENT = 0.60;
    /** Same, for the adaptive foreground: keeps the grid inside the 66/108dp safe circle. */
    static final double CONTENT_ADAPTIVE = 0.42;

    static Graphics2D gfx(BufferedImage img) {
        Graphics2D g = img.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.setRenderingHint(RenderingHints.KEY_STROKE_CONTROL, RenderingHints.VALUE_STROKE_PURE);
        g.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);
        return g;
    }

    static Shape digitShape(Graphics2D g, String d, double cx, double cy, double fontSize) {
        Font font = new Font(FONT, Font.BOLD, (int) Math.round(fontSize));
        GlyphVector gv = font.createGlyphVector(g.getFontRenderContext(), d);
        Rectangle2D b = gv.getVisualBounds();
        AffineTransform at = AffineTransform.getTranslateInstance(
                cx - b.getCenterX(), cy - b.getCenterY());
        return at.createTransformedShape(gv.getOutline());
    }

    /** The grid, its highlighted centre cell and the three given digits. */
    static void foreground(Graphics2D g, double S, double content, boolean monochrome) {
        double box = S * content, o = (S - box) / 2.0, cell = box / 3.0;
        double stroke = box * 0.046;
        double fontSize = cell * 0.80;

        Color ink = Color.WHITE;
        Shape centreCell = new RoundRectangle2D.Double(
                o + cell + stroke / 2, o + cell + stroke / 2,
                cell - stroke, cell - stroke, box * 0.04, box * 0.04);

        g.setPaint(ink);
        g.fill(centreCell);

        g.setStroke(new BasicStroke((float) stroke, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.draw(new RoundRectangle2D.Double(o, o, box, box, box * 0.10, box * 0.10));
        for (int i = 1; i < 3; i++) {
            g.draw(new Line2D.Double(o + i * cell, o + stroke, o + i * cell, o + box - stroke));
            g.draw(new Line2D.Double(o + stroke, o + i * cell, o + box - stroke, o + i * cell));
        }

        double c0 = o + cell / 2, c1 = o + cell * 1.5, c2 = o + cell * 2.5;
        g.fill(digitShape(g, "5", c0, c0, fontSize));
        g.fill(digitShape(g, "8", c2, c2, fontSize));

        // The digit in the highlighted cell is knocked out of the white fill, so the themed
        // (monochrome) icon stays a single tintable colour instead of relying on the blue.
        Shape nine = digitShape(g, "9", c1, c1, fontSize);
        if (monochrome) {
            g.setComposite(AlphaComposite.Clear);
            g.fill(nine);
            g.setComposite(AlphaComposite.SrcOver);
        } else {
            g.setPaint(DIGIT_ON_WHITE);
            g.fill(nine);
        }
    }

    static void background(Graphics2D g, double S, Shape clip) {
        if (clip != null) g.setClip(clip);
        g.setPaint(new GradientPaint(0f, 0f, BLUE_TOP, (float) S, (float) S, BLUE_BOTTOM));
        g.fill(clip != null ? clip : new Rectangle2D.Double(0, 0, S, S));
        g.setClip(null);
    }

    enum Mask { SQUARE, ROUNDED, CIRCLE }

    static BufferedImage icon(int S, Mask mask, double content) {
        BufferedImage img = new BufferedImage(S, S, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = gfx(img);
        Shape shape = switch (mask) {
            case SQUARE -> null;
            case ROUNDED -> new RoundRectangle2D.Double(0, 0, S, S, S * 0.225, S * 0.225);
            case CIRCLE -> new Ellipse2D.Double(0, 0, S, S);
        };
        background(g, S, shape);
        if (shape != null) g.setClip(shape);
        foreground(g, S, content, false);
        g.dispose();
        return img;
    }

    static BufferedImage layer(int S, boolean monochrome) {
        BufferedImage img = new BufferedImage(S, S, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = gfx(img);
        foreground(g, S, CONTENT_ADAPTIVE, monochrome);
        g.dispose();
        return img;
    }

    static BufferedImage opaque(BufferedImage src) {
        BufferedImage out = new BufferedImage(src.getWidth(), src.getHeight(), BufferedImage.TYPE_INT_RGB);
        Graphics2D g = gfx(out);
        g.drawImage(src, 0, 0, null);
        g.dispose();
        return out;
    }

    static void write(BufferedImage img, String path) throws IOException {
        File f = new File(path);
        f.getParentFile().mkdirs();
        ImageIO.write(img, "png", f);
        System.out.println("  " + path + "  " + img.getWidth() + "px");
    }

    static final String ANDROID_RES = "composeApp/src/androidMain/res";
    static final String IOS_ICON =
            "iosApp/iosApp/Assets.xcassets/AppIcon.appiconset/app-icon-1024.png";

    /** Run from the repository root: {@code java tools/icon/IconGen.java}. */
    public static void main(String[] args) throws Exception {
        String res = args.length > 0 ? args[0] : ANDROID_RES;
        String ios = args.length > 1 ? args[1] : IOS_ICON;

        String[] densities = {"mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"};
        int[] legacy = {48, 72, 96, 144, 192};
        int[] adaptive = {108, 162, 216, 324, 432};

        for (int i = 0; i < densities.length; i++) {
            String dir = res + "/mipmap-" + densities[i] + "/";
            write(icon(legacy[i], Mask.ROUNDED, CONTENT), dir + "ic_launcher.png");
            write(icon(legacy[i], Mask.CIRCLE, CONTENT), dir + "ic_launcher_round.png");
            write(layer(adaptive[i], false), dir + "ic_launcher_foreground.png");
            write(layer(adaptive[i], true), dir + "ic_launcher_monochrome.png");
        }

        write(opaque(icon(1024, Mask.SQUARE, CONTENT)), ios);
        System.out.println("done");
    }
}
