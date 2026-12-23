# Génère les logos vectoriels (texte converti en tracés) et les PNG.
import cairosvg, uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
import io

def text(path, s, x, y, width, fill):
    f = TTFont(path); f.flavor = None; b = io.BytesIO(); f.save(b)
    font = hb.Font(hb.Face(b.getvalue()))
    buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties(); hb.shape(font, buf)
    gs, order, cur, out = f.getGlyphSet(), f.getGlyphOrder(), 0, ""
    for i, p in zip(buf.glyph_infos, buf.glyph_positions):
        pen = SVGPathPen(gs); gs[order[i.codepoint]].draw(pen)
        out += f'<path transform="translate({cur+p.x_offset} {p.y_offset})" d="{pen.getCommands()}"/>'
        cur += p.x_advance
    k = width / cur
    return f'<g fill="{fill}" transform="translate({x} {y}) scale({k} {-k})">{out}</g>'

M = "node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff"
AR = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

def symbol(green, gold, ink):
    return (f'<path d="M580 195V150a78 78 0 0 1 156 0v45" fill="none" stroke="{green}" stroke-width="28"/>'
      f'<path d="M545 190H828L855 360 505 385Z" fill="{green}"/>'
      + text(AR, "حلال", 575, 322, 180, ink) +
      f'<path fill="{gold}" d="M668 55C530 45 411 150 411 285C411 390 500 462 615 455C690 450 745 420 790 392C720 408 660 410 600 390C515 362 480 300 485 235C492 150 565 80 668 55Z"/>'
      f'<path fill="{gold}" d="M875 167l15 39 42 3-32 27 10 41-35-22-35 22 10-41-32-27 42-3z"/>'
      f'<path fill="{gold}" d="M540 458C700 470 770 350 1000 397C850 380 760 480 540 458Z"/>')

def words(green, gold, pill, ink):
    return (text(M, "HALAL", 255, 615, 745, green) +
      f'<rect x="192" y="635" width="896" height="142" rx="71" fill="{pill}" stroke="{gold}" stroke-width="8"/>'
      f'<g stroke="{gold}" stroke-width="10" stroke-linecap="round" fill="none"><path d="M237 685h45M230 708h52M245 731h37"/></g>'
      f'<g stroke="{ink}" stroke-width="10" fill="none" stroke-linejoin="round"><path d="M280 665h24l18 66h55l14-48h-77"/></g>'
      f'<circle cx="328" cy="750" r="10" fill="{ink}"/><circle cx="370" cy="750" r="10" fill="{ink}"/>'
      + text(M, "DOUNIA", 415, 740, 625, ink))

def save(name, box, body, bg=None, px=2000):
    x, y, w, h = box
    r = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {h}">{r}{body}</svg>'
    open(f"public/brand/{name}.svg", "w").write(s)
    cairosvg.svg2png(bytestring=s.encode(), write_to=f"public/brand/{name}.png", output_width=px)
    return s

G, O, W = "#075B40", "#D6AD57", "#FFFFFF"
V, S = (180, 30, 920, 770), (390, 30, 630, 460)
full = lambda g, o, p, i: symbol(g, o, i) + words(g, o, p, i)
save("logo-vertical", V, full(G, O, G, W))
save("logo-fond-blanc", V, full(G, O, G, W), W)
save("logo-fond-vert", V, symbol("#10845A", O, W) + words(W, O, "#10845A", W), G)
save("logo-monochrome", V, full(G, G, G, W))
save("symbole", S, symbol(G, O, W))
horiz = (f'<g transform="translate(0 10) scale(.6) translate(-390 -30)">{symbol(G,O,W)}</g>'
         + text(M, "HALAL", 410, 135, 520, G) + text(M, "DOUNIA", 410, 255, 520, G))
save("logo-horizontal", (0, 0, 950, 300), horiz)
icon = save("icone-mobile", (365, -80, 680, 680), symbol("#10845A", O, W), G, 512)
open("src/app/icon.svg", "w").write(icon)
