var c=app.project.items.addComp('manlaser — Два прохода',1200,600,1,6,30);
c.bgColor=[.035,.035,.035];
function layer(name,filled){
 var l=c.layers.addShape();l.name=name;l.property('ADBE Transform Group').property('ADBE Position').setValue([230,249]);
 var g=l.property('ADBE Root Vectors Group').addProperty('ADBE Vector Group').property('ADBE Vectors Group');
 for(var i=0;i<ARGS.paths.length;i++){var p=ARGS.paths[i];var s=new Shape();s.vertices=p.vertices;s.inTangents=p.inTangents;s.outTangents=p.outTangents;s.closed=true;g.addProperty('ADBE Vector Shape - Group').property('ADBE Vector Shape').setValue(s);}
 var f=g.addProperty(filled?'ADBE Vector Graphic - Fill':'ADBE Vector Graphic - Stroke');f.property(filled?'ADBE Vector Fill Color':'ADBE Vector Stroke Color').setValue(filled?[.976,.976,.976]:[.91,.314,.008]);if(!filled)f.property('ADBE Vector Stroke Width').setValue(1.2);
 var mask=l.property('ADBE Mask Parade').addProperty('ADBE Mask Atom').property('ADBE Mask Shape');
 function box(w){var s=new Shape();s.vertices=[[-15,-30],[w,-30],[w,140],[-15,140]];s.closed=true;return s;}
 mask.setValueAtTime(filled?2.76:.48,box(-14));mask.setValueAtTime(filled?4.56:2.28,box(780));return l;
}
layer('01 · Контуры',false);layer('02 · Заливка',true);
for(var j=0;j<2;j++){var l=c.layers.addShape();l.name=j?'Второй проход':'Первый проход';var g=l.property('ADBE Root Vectors Group').addProperty('ADBE Vector Group').property('ADBE Vectors Group');g.addProperty('ADBE Vector Shape - Rect').property('ADBE Vector Rect Size').setValue([j?5:1.5,146]);g.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue([.91,.314,.008]);var start=j?2.76:.48;var end=j?4.56:2.28;l.inPoint=start;l.outPoint=end;var p=l.property('ADBE Transform Group').property('ADBE Position');p.setValueAtTime(start,[218,300]);p.setValueAtTime(end,[1010,300]);}
c.time=5;c.openInViewer();app.project.save(new File(ARGS.output));return {comp:c.name,layers:c.numLayers,file:ARGS.output};
