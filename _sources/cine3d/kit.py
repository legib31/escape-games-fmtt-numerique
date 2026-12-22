"""Boîte à outils des cinématiques 3D (Blender 4.5, lancé en ligne de commande).

Tout est construit par le code : pas de fichier .blend à garder.
Unités : mètres. Z vers le haut, la caméra regarde vers +Y. 24 images par seconde.
"""
import bpy, bmesh, math, random
from mathutils import Vector, Matrix, Euler

FPS = 24
PI = math.pi


# ---------------------------------------------------------------- scène
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _M.clear()
    s = bpy.context.scene
    s.render.fps = FPS
    s.unit_settings.system = 'METRIC'
    return s


def link(o, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if parent is not None:
        o.parent = parent
    return o


def empty(name, loc=(0, 0, 0), parent=None, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.empty_display_size = .1
    o.location = loc
    o.rotation_euler = rot
    return link(o, parent)


# ---------------------------------------------------------------- matières
_M = {}


def lin(h):
    """#rrggbb -> RVB linéaire"""
    h = h.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)
    return tuple(out)


def mat(name, color='#cccccc', rough=.45, metal=0., coat=0., emit=None, power=0., trans=0., ior=1.45,
        alpha=1., grain=.12, bump=0., scale=9., tint=.0, sss=0.):
    """Matière « peinture / métal / plastique » avec une légère usure (grain) pour éviter l'aspect trop lisse."""
    if name in _M:
        return _M[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    c = lin(color)
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Coat Roughness'].default_value = .12
    b.inputs['Transmission Weight'].default_value = trans
    b.inputs['IOR'].default_value = ior
    b.inputs['Alpha'].default_value = alpha
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss
        b.inputs['Subsurface Radius'].default_value = (.05, .05, .05)
    if emit:
        b.inputs['Emission Color'].default_value = (*lin(emit), 1)
        b.inputs['Emission Strength'].default_value = power
    if (grain or bump or tint) and not trans:
        co = nt.nodes.new('ShaderNodeTexCoord')
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 6
        n.inputs['Roughness'].default_value = .62
        nt.links.new(co.outputs['Object'], n.inputs['Vector'])
        r = nt.nodes.new('ShaderNodeMapRange')
        r.inputs['From Min'].default_value = .3
        r.inputs['From Max'].default_value = .7
        r.inputs['To Min'].default_value = max(.02, rough - grain)
        r.inputs['To Max'].default_value = min(1, rough + grain)
        nt.links.new(n.outputs['Fac'], r.inputs['Value'])
        nt.links.new(r.outputs['Result'], b.inputs['Roughness'])
        if tint:
            mx = nt.nodes.new('ShaderNodeMix')
            mx.data_type = 'RGBA'
            mx.inputs[6].default_value = (*[x * (1 - tint) for x in c], 1)
            mx.inputs[7].default_value = (*[min(1, x * (1 + tint)) for x in c], 1)
            nt.links.new(n.outputs['Fac'], mx.inputs[0])
            nt.links.new(mx.outputs[2], b.inputs['Base Color'])
        if bump:
            n2 = nt.nodes.new('ShaderNodeTexNoise')
            n2.inputs['Scale'].default_value = scale * 9
            n2.inputs['Detail'].default_value = 4
            nt.links.new(co.outputs['Object'], n2.inputs['Vector'])
            bp = nt.nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .02
            nt.links.new(n2.outputs['Fac'], bp.inputs['Height'])
            nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    _M[name] = m
    return m


def glow(name, color, power):
    """Matière lumineuse pure, dont la force et la couleur peuvent s'animer (voir key_glow)."""
    if name in _M:
        return _M[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission')
    e.name = 'E'
    e.inputs['Color'].default_value = (*lin(color), 1)
    e.inputs['Strength'].default_value = power
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs[0], o.inputs[0])
    _M[name] = m
    return m


def key_glow(m, frame, color=None, power=None, interp='CONSTANT'):
    e = m.node_tree.nodes['E']
    if color is not None:
        e.inputs['Color'].default_value = (*lin(color), 1)
        e.inputs['Color'].keyframe_insert('default_value', frame=frame)
    if power is not None:
        e.inputs['Strength'].default_value = power
        e.inputs['Strength'].keyframe_insert('default_value', frame=frame)
    a = m.node_tree.animation_data
    if a and a.action:
        for fc in fcurves(a.action):
            for k in fc.keyframe_points:
                if abs(k.co.x - frame) < .01:
                    k.interpolation = interp


def stripes(name, c1, c2, freq=4., rough=.5, angle=1.):
    """Bandes de danger en biais."""
    if name in _M:
        return _M[name]
    m = mat(name, c1, rough=rough, grain=.0)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    co = nt.nodes.new('ShaderNodeTexCoord')
    sp = nt.nodes.new('ShaderNodeSeparateXYZ')
    nt.links.new(co.outputs['Object'], sp.inputs[0])
    a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'
    a.inputs[1].default_value = angle
    nt.links.new(sp.outputs['Z'], a.inputs[0])
    nt.links.new(sp.outputs['X'], a.inputs[2])
    a1 = nt.nodes.new('ShaderNodeMath'); a1.operation = 'ADD'
    nt.links.new(a.outputs[0], a1.inputs[0])
    nt.links.new(sp.outputs['Y'], a1.inputs[1])
    f = nt.nodes.new('ShaderNodeMath'); f.operation = 'MULTIPLY'
    f.inputs[1].default_value = freq
    nt.links.new(a1.outputs[0], f.inputs[0])
    fr = nt.nodes.new('ShaderNodeMath'); fr.operation = 'FRACT'
    nt.links.new(f.outputs[0], fr.inputs[0])
    g = nt.nodes.new('ShaderNodeMath'); g.operation = 'GREATER_THAN'
    g.inputs[1].default_value = .5
    nt.links.new(fr.outputs[0], g.inputs[0])
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (*lin(c1), 1)
    mx.inputs[7].default_value = (*lin(c2), 1)
    nt.links.new(g.outputs[0], mx.inputs[0])
    nt.links.new(mx.outputs[2], b.inputs['Base Color'])
    return m


# ---------------------------------------------------------------- formes
def _obj(name, me, m, loc, rot, parent, smooth=True, sharp=35):
    if m is not None:
        me.materials.append(m)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(sharp))
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.rotation_euler = rot
    return link(o, parent)


def bevel(o, w, seg=3):
    if w <= 0:
        return o
    b = o.modifiers.new('bevel', 'BEVEL')
    b.width = w
    b.segments = seg
    b.limit_method = 'ANGLE'
    b.angle_limit = math.radians(40)
    b.harden_normals = True
    return o


def box(name, size, loc=(0, 0, 0), m=None, parent=None, r=.02, seg=3, rot=(0, 0, 0), top=1., topy=None):
    """Boîte aux bords arrondis. top : largeur du haut par rapport au bas (forme de bac)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    ty = top if topy is None else topy
    for v in bm.verts:
        k = (top, ty) if v.co.z > 0 else (1, 1)
        v.co = Vector((v.co.x * size[0] * k[0], v.co.y * size[1] * k[1], v.co.z * size[2]))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return bevel(_obj(name, me, m, loc, rot, parent), r, seg)


def cyl(name, r, h, loc=(0, 0, 0), m=None, parent=None, axis='Z', r2=None, b=.012, seg=48, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    if axis == 'X':
        bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(PI / 2, 3, 'Y'))
    elif axis == 'Y':
        bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(PI / 2, 3, 'X'))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return bevel(_obj(name, me, m, loc, rot or (0, 0, 0), parent), b, 3)


def ball(name, r, loc=(0, 0, 0), m=None, parent=None, scale=(1, 1, 1), seg=40):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2, radius=r)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    o = _obj(name, me, m, loc, (0, 0, 0), parent, sharp=180)
    o.scale = scale
    return o


def lathe(name, prof, m=None, loc=(0, 0, 0), parent=None, seg=48, rot=(0, 0, 0), sharp=40):
    """Forme tournée autour de Z. prof : liste (rayon, hauteur)."""
    vs, fs = [], []
    for r, z in prof:
        for i in range(seg):
            a = 2 * PI * i / seg
            vs.append((r * math.cos(a), r * math.sin(a), z))
    n = len(prof)
    for j in range(n - 1):
        for i in range(seg):
            k = (i + 1) % seg
            fs.append((j * seg + i, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    return _obj(name, me, m, loc, rot, parent, sharp=sharp)


def tube(name, pts, r, m=None, parent=None, loc=(0, 0, 0), closed=False, smooth=True, res=10):
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = r
    cu.bevel_resolution = 5
    cu.resolution_u = res
    cu.use_fill_caps = True
    if smooth:
        s = cu.splines.new('BEZIER')
        s.bezier_points.add(len(pts) - 1)
        for p, q in zip(s.bezier_points, pts):
            p.co = q
            p.handle_left_type = p.handle_right_type = 'AUTO'
    else:
        s = cu.splines.new('POLY')
        s.points.add(len(pts) - 1)
        for p, q in zip(s.points, pts):
            p.co = (*q, 1)
    s.use_cyclic_u = closed
    if m:
        cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    o.location = loc
    return link(o, parent)


def shape(name, pts, depth, m=None, parent=None, loc=(0, 0, 0), rot=(PI / 2, 0, 0), b=.004):
    """Contour plat (x, y) épaissi. Par défaut dressé face à la caméra (-Y)."""
    cu = bpy.data.curves.new(name, 'CURVE')
    cu.dimensions = '2D'
    cu.fill_mode = 'BOTH'
    cu.extrude = depth / 2
    cu.bevel_depth = b
    cu.bevel_resolution = 2
    loops = pts if isinstance(pts[0][0], (list, tuple)) else [pts]
    for lp in loops:
        s = cu.splines.new('POLY')
        s.points.add(len(lp) - 1)
        for p, q in zip(s.points, lp):
            p.co = (q[0], q[1], 0, 1)
        s.use_cyclic_u = True
    if m:
        cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    o.location = loc
    o.rotation_euler = rot
    return link(o, parent)


def rrect(w, h, r, n=8):
    """Contour de rectangle arrondi centré."""
    out = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n)
            out.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return out


def oval(rx, ry, n=40, a0=0, a1=360):
    return [(rx * math.cos(math.radians(a0 + (a1 - a0) * i / n)), ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n if a1 - a0 == 360 else n + 1)]


_F = {}


def text(name, body, size, m=None, loc=(0, 0, 0), parent=None, rot=(PI / 2, 0, 0), font='C:/Windows/Fonts/segoeuib.ttf', depth=.006, squeeze=1.):
    if font not in _F or font not in [f.filepath for f in bpy.data.fonts]:
        _F[font] = bpy.data.fonts.load(font, check_existing=True)
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body = body
    cu.font = _F[font]
    cu.size = size
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.extrude = depth
    if m:
        cu.materials.append(m)
    o = bpy.data.objects.new(name, cu)
    o.location = loc
    o.rotation_euler = rot
    o.scale = (squeeze, 1, 1)
    return link(o, parent)


# ---------------------------------------------------------------- animation
def fcurves(action):
    try:
        return list(action.fcurves)
    except AttributeError:
        return [f for l in action.layers for s in l.strips for b in s.channelbags for f in b.fcurves]


def key(o, path, frame, value, interp='BEZIER', ease='AUTO', idx=-1, back=None):
    """Pose une clé. interp : BEZIER, LINEAR, CONSTANT, BACK, BOUNCE, ELASTIC, EXPO, SINE…
    L'interpolation s'applique au trajet qui PART de cette clé."""
    if idx >= 0:
        getattr(o, path)[idx] = value
    elif path in ('hide_render', 'hide_viewport'):
        setattr(o, path, value)
    else:
        setattr(o, path, value)
    o.keyframe_insert(path, index=idx, frame=frame)
    for fc in fcurves(o.animation_data.action):
        if fc.data_path == path and (idx < 0 or fc.array_index == idx):
            for k in fc.keyframe_points:
                if abs(k.co.x - frame) < .01:
                    k.interpolation = interp
                    k.easing = ease
                    if back is not None:
                        k.back = back


def keys(o, path, seq, idx=-1, interp='BEZIER', ease='AUTO'):
    """seq : (image, valeur[, interp[, ease]])"""
    for s in seq:
        key(o, path, s[0], s[1], s[2] if len(s) > 2 else interp, s[3] if len(s) > 3 else ease, idx)


def cut(o, path, frame, value, idx=-1, interp='BEZIER', ease='AUTO'):
    """Changement net entre deux plans (sans traînée de flou de mouvement)."""
    cur = eval_at(o, path, frame - .6, idx)
    key(o, path, frame - .6, cur, 'CONSTANT', 'AUTO', idx)
    key(o, path, frame - .55, value, interp, ease, idx)


def eval_at(o, path, frame, idx=-1):
    v = getattr(o, path)
    a = o.animation_data.action if o.animation_data else None
    if idx >= 0:
        if a:
            for fc in fcurves(a):
                if fc.data_path == path and fc.array_index == idx:
                    return fc.evaluate(frame)
        return v[idx]
    if hasattr(v, '__len__'):
        out = list(v)
        if a:
            for fc in fcurves(a):
                if fc.data_path == path:
                    out[fc.array_index] = fc.evaluate(frame)
        return out
    if a:
        for fc in fcurves(a):
            if fc.data_path == path:
                return fc.evaluate(frame)
    return v


def show(o, f0, f1):
    """Objet (et ses enfants) visible seulement de f0 à f1."""
    for x in [o, *o.children_recursive]:
        for p in ('hide_render', 'hide_viewport'):
            key(x, p, 0, True, 'CONSTANT')
            key(x, p, f0, False, 'CONSTANT')
            if f1 is not None:
                key(x, p, f1 + 1, True, 'CONSTANT')


def wiggle(o, path, idx, strength, scale, f0=None, f1=None, phase=0., blend=6):
    """Tremblement (bruit) ajouté à une courbe existante ou créée."""
    if not (o.animation_data and o.animation_data.action and any(fc.data_path == path and fc.array_index == idx for fc in fcurves(o.animation_data.action))):
        key(o, path, 0, getattr(o, path)[idx], idx=idx)
    for fc in fcurves(o.animation_data.action):
        if fc.data_path == path and fc.array_index == idx:
            n = fc.modifiers.new('NOISE')
            n.strength = strength
            n.scale = scale
            n.phase = phase
            n.offset = phase * 3
            if f0 is not None:
                n.use_restricted_range = True
                n.frame_start, n.frame_end = f0, f1
                n.blend_in = n.blend_out = blend


# ---------------------------------------------------------------- caméras
def camera(name, f, lens=35, fstop=2.8):
    c = bpy.data.cameras.new(name)
    c.lens = lens
    c.dof.use_dof = True
    c.dof.aperture_fstop = fstop
    o = bpy.data.objects.new(name, c)
    link(o)
    t = empty(name + '_vise')
    k = o.constraints.new('TRACK_TO')
    k.target = t
    k.track_axis = 'TRACK_NEGATIVE_Z'
    k.up_axis = 'UP_Y'
    c.dof.focus_object = t
    mk = bpy.context.scene.timeline_markers.new(name, frame=f)
    mk.camera = o
    return o, t


# ---------------------------------------------------------------- lumières
def area(name, loc, to, size, power, color='#ffffff', sizey=None):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = power
    l.color = lin(color)
    l.size = size
    if sizey:
        l.shape = 'RECTANGLE'
        l.size_y = sizey
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return link(o)


def spot(name, loc, to, power, angle=60, blend=.6, color='#ffffff', size=.1, parent=None):
    l = bpy.data.lights.new(name, 'SPOT')
    l.energy = power
    l.color = lin(color)
    l.spot_size = math.radians(angle)
    l.spot_blend = blend
    l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return link(o, parent)


def point(name, loc, power, color='#ffffff', size=.1, parent=None):
    l = bpy.data.lights.new(name, 'POINT')
    l.energy = power
    l.color = lin(color)
    l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l)
    o.location = loc
    return link(o, parent)


def key_light(o, seq, interp='BEZIER'):
    for s in seq:
        o.data.energy = s[1]
        o.data.keyframe_insert('energy', frame=s[0])
    for fc in fcurves(o.data.animation_data.action):
        for k in fc.keyframe_points:
            k.interpolation = interp


# ---------------------------------------------------------------- rendu
def setup(w=1280, h=720, engine='CYCLES', samples=48, look='AgX - Medium High Contrast', exposure=0., blur=True, view='AgX'):
    s = bpy.context.scene
    r = s.render
    r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGB'
    r.image_settings.compression = 20
    s.view_settings.view_transform = view
    try:
        s.view_settings.look = look
    except TypeError:
        s.view_settings.look = 'None'
    s.view_settings.exposure = exposure
    r.use_motion_blur = blur
    r.motion_blur_shutter = .45
    if engine == 'CYCLES':
        r.engine = 'CYCLES'
        p = bpy.context.preferences.addons['cycles'].preferences
        for t in ('OPTIX', 'CUDA'):
            try:
                p.compute_device_type = t
                p.get_devices()
                if any(d.type == t for d in p.devices):
                    break
            except TypeError:
                pass
        for d in p.devices:
            d.use = d.type != 'CPU'
        c = s.cycles
        c.device = 'GPU'
        c.samples = samples
        c.use_adaptive_sampling = True
        c.adaptive_threshold = float(__import__('os').environ.get('SEUIL', '.03'))
        c.use_denoising = True
        c.denoiser = 'OPENIMAGEDENOISE'
        c.denoising_use_gpu = True
        c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
        c.max_bounces = 6
        c.diffuse_bounces = 3
        c.glossy_bounces = 3
        c.transmission_bounces = 6
        c.transparent_max_bounces = 8
        c.volume_bounces = 0
        c.caustics_reflective = c.caustics_refractive = False
        c.sample_clamp_indirect = 4
        c.use_light_tree = not __import__('os').environ.get('SANS_ARBRE')      # SANS_ARBRE=1 : un tiers plus rapide, même image (vérifié sur le Plan et Plume ; à comparer avant sur les scènes à nombreuses petites lumières)
        r.use_persistent_data = True
    else:
        try:
            r.engine = 'BLENDER_EEVEE_NEXT'
        except TypeError:
            r.engine = 'BLENDER_EEVEE'
        e = s.eevee
        e.taa_render_samples = samples
        e.use_raytracing = True
        e.use_shadows = True
        e.shadow_ray_count = 2
        e.shadow_step_count = 8
        e.volumetric_tile_size = '4'
        e.volumetric_samples = 96
        e.use_volumetric_shadows = True
        e.volumetric_end = 40
        try:
            e.fast_gi_method = 'GLOBAL_ILLUMINATION'
            e.use_fast_gi = True
        except (AttributeError, TypeError):
            pass
    return s


def compo(bloom=.35, vignette=.35, seuil=1.):
    """Halo autour des lumières, léger voile aux bords, touche de couleur."""
    s = bpy.context.scene
    s.use_nodes = True
    s.render.compositor_device = 'GPU'
    nt = s.node_tree
    nt.nodes.clear()
    L = nt.nodes.new('CompositorNodeRLayers')
    g = nt.nodes.new('CompositorNodeGlare')
    g.glare_type = 'BLOOM'
    g.quality = 'HIGH'
    for n, v in (('Threshold', seuil), ('Strength', bloom), ('Size', .55), ('Smoothness', .3), ('Saturation', 1.), ('Maximum', 12.)):
        if n in g.inputs:
            g.inputs[n].default_value = v
    nt.links.new(L.outputs['Image'], g.inputs['Image'])
    last = g.outputs['Image']
    if vignette:
        el = nt.nodes.new('CompositorNodeEllipseMask')
        for n, v in (('mask_width', 1.15), ('mask_height', 1.15)):
            if hasattr(el, n):
                setattr(el, n, v)
        if 'Size' in el.inputs:
            el.inputs['Size'].default_value = (1.15, 1.15) if len(el.inputs['Size'].default_value) == 2 else (1.15, 1.15, 0)
        bl = nt.nodes.new('CompositorNodeBlur')
        if hasattr(bl, 'size_x'):
            bl.filter_type = 'FAST_GAUSS'
            bl.use_relative = False
            bl.size_x = bl.size_y = int(s.render.resolution_x * .22)
        nt.links.new(el.outputs[0], bl.inputs['Image'])
        rg = nt.nodes.new('CompositorNodeMapRange')
        rg.inputs['From Min'].default_value = 0
        rg.inputs['From Max'].default_value = 1
        rg.inputs['To Min'].default_value = 1 - vignette
        rg.inputs['To Max'].default_value = 1
        nt.links.new(bl.outputs[0], rg.inputs['Value'])
        mx = nt.nodes.new('CompositorNodeMixRGB')
        mx.blend_type = 'MULTIPLY'
        mx.inputs[0].default_value = 1
        nt.links.new(last, mx.inputs[1])
        nt.links.new(rg.outputs[0], mx.inputs[2])
        last = mx.outputs[0]
    c = nt.nodes.new('CompositorNodeComposite')
    nt.links.new(last, c.inputs['Image'])


def brume(size, loc, density=.02, color='#dfeee8', aniso=.45):
    """Air légèrement poussiéreux : rend les rayons de lumière visibles."""
    m = bpy.data.materials.new('brume')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    v = nt.nodes.new('ShaderNodeVolumeScatter')
    v.inputs['Color'].default_value = (*lin(color), 1)
    v.inputs['Density'].default_value = density
    v.inputs['Anisotropy'].default_value = aniso
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(v.outputs[0], o.inputs['Volume'])
    m.cycles.homogeneous_volume = True          # densité constante : calcul bien plus rapide
    b = box('brume', size, loc, m, r=0)
    b.display_type = 'WIRE'
    return b
