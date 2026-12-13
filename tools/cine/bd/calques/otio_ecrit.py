# Réécrit la timeline au format OTIO à partir du FCPXML (mêmes plans, avec les chemins des médias)
import sys, re, xml.etree.ElementTree as ET, opentimelineio as otio
src, dst = sys.argv[1], sys.argv[2]
x = ET.parse(src).getroot()
FPS = 30
def rt(s):
    if s == '0s': return 0
    n, d = s[:-1].split('/'); return round(int(n) * FPS / int(d))
assets = {a.get('id'): (a.find('media-rep').get('src'), a.get('hasVideo') == '1', a.get('duration')) for a in x.iter('asset')}
seq = x.find('.//sequence'); total = rt(seq.get('duration'))
tl = otio.schema.Timeline(name=x.find('.//project').get('name'))
lanes = {}
for c in x.iter('asset-clip'):
    lanes.setdefault(int(c.get('lane')), []).append(c)
for lane in sorted([l for l in lanes if l > 0]) + sorted([l for l in lanes if l < 0], reverse=True):
    video = lane > 0
    tr = otio.schema.Track(name=(f'V{lane}' if video else f'A{-lane}'), kind=otio.schema.TrackKind.Video if video else otio.schema.TrackKind.Audio)
    pos = 0
    for c in sorted(lanes[lane], key=lambda c: rt(c.get('offset'))):
        o, s, d = rt(c.get('offset')), rt(c.get('start')), rt(c.get('duration'))
        if o > pos: tr.append(otio.schema.Gap(source_range=otio.opentime.TimeRange(otio.opentime.RationalTime(0, FPS), otio.opentime.RationalTime(o - pos, FPS))))
        url, _, adur = assets[c.get('ref')]
        ref = otio.schema.ExternalReference(target_url=url, available_range=otio.opentime.TimeRange(otio.opentime.RationalTime(0, FPS), otio.opentime.RationalTime(rt(adur), FPS)))
        tr.append(otio.schema.Clip(name=c.get('name'), media_reference=ref, source_range=otio.opentime.TimeRange(otio.opentime.RationalTime(s, FPS), otio.opentime.RationalTime(d, FPS))))
        pos = o + d
    tl.tracks.append(tr)
for m in x.iter('marker'):
    tl.tracks.markers.append(otio.schema.Marker(name=m.get('value'), marked_range=otio.opentime.TimeRange(otio.opentime.RationalTime(rt(m.get('start')), FPS), otio.opentime.RationalTime(1, FPS))))
otio.adapters.write_to_file(tl, dst)
print(dst, [ (t.name, len(t)) for t in tl.tracks])
