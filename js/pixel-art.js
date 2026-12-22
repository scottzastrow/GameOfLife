/*
 * Life Planes — Original pixel art for the starting patterns
 * Co-authors: Scott Zastrow and ChatGPT (OpenAI)
 * Original Game of Life: John Horton Conway
 */
(function(root){
'use strict';

// Index zero is transparent. The other three entries are the drawing swatches.
const palette=['#5befc6','#b59aff','#ffb568'];
const rgb=palette.map(hex=>hex.slice(1).match(/../g).map(n=>parseInt(n,16)));
function draw(name,paint){
  const width=32,height=32,pixels=new Uint8Array(width*height);
  const point=(x,y,c)=>{
    x=Math.round(x);y=Math.round(y);
    if(x>=0&&y>=0&&x<width&&y<height)pixels[x+y*width]=c;
  };
  function line(x,y,u,v,c){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    for(let i=0;i<=n;i++)point(x+(u-x)*i/n,y+(v-y)*i/n,c);
  }
  function disk(cx,cy,rx,ry,c){
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      if(((x-cx)/rx)**2+((y-cy)/ry)**2<=1)point(x,y,c);
    }
  }
  function stamp(x,y,rows,mirror=false){
    rows.forEach((row,j)=>Array.from(row).forEach((letter,i)=>{
      const c='.abc'.indexOf(letter);
      if(c<1)return;
      point(x+i,y+j,c);
      if(mirror)point(2*(x+row.length-1)-x-i,y+j,c);
    }));
  }
  paint({point,line,disk,stamp});
  const data=new Uint8ClampedArray(width*height*4);
  pixels.forEach((c,i)=>{if(c)data.set([...rgb[c-1],255],4*i)});
  return {name,width,height,data};
}

const sprites=[
  draw('Flower',({disk,line,stamp})=>{
    line(16,12,16,28,1);line(15,14,15,27,1);
    stamp(6,18,['aaaa......','aaaaaa....','.aacaaaa..','..aacaaaa.','...aaacaaa','.....aaaaa']);
    stamp(17,20,['.......aaa','....aaaaaa','..aaacaaa.','.aacaaaa..','aaaaaa....','aa........']);
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4;
      disk(15.5+Math.cos(a)*6,10.5+Math.sin(a)*6,3.25,3.25,2);
      disk(15.5+Math.cos(a)*7,10.5+Math.sin(a)*7,1.4,1.4,3);
    }
    disk(15.5,10.5,4.25,4.25,3);
    disk(15.5,10.5,2.2,2.2,1);
  }),
  draw('Butterfly',({stamp})=>stamp(5,8,[
    '........b...', '.........b..', '.aa.......b.', '.aaaa......b',
    '.accca.....b', '..acccaa..bb', '..acbbbaa.bb', '...abbccabbc',
    '....aaaccbbc', '......bbbbbc', '....aaaacbbb', '...aaccab.bb',
    '...acccab..b', '...acabb...b', '....ab......', '...a........'
  ],true)),
  draw('Tree',({disk,line,point})=>{
    for(const [x,y,r] of [[8,15,5],[24,15,5],[16,12,8],[10,10,5],[22,10,5],[16,7,5]]){
      disk(x,y,r,r,2);disk(x,y-1,r-.5,r-.6,1);
    }
    for(let x=14;x<=17;x++)line(x,17,x,28,3);
    for(const [x,y,u,v] of [[15,21,7,13],[16,23,25,14],[16,19,17,8],[16,16,11,11],[16,15,21,10]]){
      line(x,y,u,v,3);line(x,y+1,u,v+1,3);
    }
    for(const [x,y] of [[8,9],[16,5],[13,15],[23,12],[20,8],[7,16],[22,16],[13,8]])disk(x,y,1.2,1.2,3);
    line(11,28,20,28,3);line(8,29,24,29,1);point(10,28,1);point(22,28,1);
  }),
  draw('Human',({stamp})=>stamp(6,2,[
    '.........aaaa.......','........aaaaaa......','........aaaaaa......','........aaaaaa......',
    '.........aaaa.......','..........aa........','........bbbbbb......','......bbbbbbbbb.....',
    '.....bbbbbbaabb.....','....bbb.bbbaa.bb....','...bbb.bbbba..bb....','...aa..bbbb...aaa...',
    '...aa.bbbbb....aaaa.','......bbbbb.....aaa.','......bbbbbb........','......ccccccc.......',
    '.....ccccccccc......','.....ccc..ccccc.....','....ccc.....ccc.....','..ccccc......cc.....',
    '.ccccc.......ccc....','aaccc.........cc....','aa............ccc...','aa.............cc...',
    'a..............cc...','...............aa...','...............aaaa.','...............aaaaa'
  ])),
  draw('DNA helix',({point,line})=>{
    for(let y=2;y<=29;y++){
      const dx=Math.round(7*Math.cos((y-2)*Math.PI/13));
      if(y%3===0)line(16-dx,y,16+dx,y,3);
      for(let j=-1;j<=1;j++){point(16-dx+j,y,1);point(16+dx+j,y,2)}
    }
  }),
  draw('Snowflake',({point,line,disk})=>{
    for(let i=0;i<6;i++){
      const a=Math.PI*i/3-Math.PI/2;
      const xy=(radius,offset=0)=>[16+radius*Math.cos(a)-offset*Math.sin(a),16+radius*Math.sin(a)+offset*Math.cos(a)];
      line(16,16,...xy(14),1);
      for(const sign of [-1,1]){
        line(...xy(4),...xy(7,sign*4),2);
        line(...xy(9),...xy(12,sign*3),1);
        point(...xy(12,sign*3),3);
      }
      disk(...xy(14),1,1,2);
    }
    disk(16,16,3,3,1);disk(16,16,1.75,1.75,3);
  }),
  draw('Spiral galaxy',({point,disk})=>{
    for(let i=0;i<3;i++)for(let k=0;k<76;k++){
      const r=2+k/6,a=r*.36+i*2*Math.PI/3;
      const x=15.5+Math.cos(a)*r,y=15.5+Math.sin(a)*r;
      point(x,y,k<14?3:1);
      if(k<55)point(x+Math.cos(a),y+Math.sin(a),2);
      if(k%4===0)point(x-1.7*Math.cos(a),y-1.7*Math.sin(a),2);
    }
    disk(15.5,15.5,3,3,3);disk(15.5,15.5,1.4,1.4,1);
    for(const [x,y] of [[3,8],[5,19],[24,5],[29,13],[20,27],[9,26],[17,3]])point(x,y,3);
  }),
  draw('Gopher',({stamp})=>stamp(4,3,[
    '..ccc........','..ccccc.ccccc','..cbbcccccccc','..cbccccccccc',
    '...cccccccccc','..cccccaaaccc','.cccccabbbacc','.cccccab.bacc',
    '.cccccabbbacc','.ccccccaaaccc','.ccccccccccbb','.ccccaacccbbb',
    '..ccaaaaaaabb','..caaaaaaaacc','...caaabbbaaa','....cccccbaaa',
    '....ccccccbba','...ccccabbbbb','..cccaaacaaaa','..cccaaaacaaa',
    '..bcccaaaaaaa','...bbbaaaaaaa','....bbbaaaaaa','...ccccbbbbaa',
    '..ccccccbbbbb','..cabcabc....'
  ],true))
];
const api={palette,sprites};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.PixelArt=api;
})(globalThis);
