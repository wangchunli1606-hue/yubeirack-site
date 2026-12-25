/* YubeiRack 产品卡片统一渲染 — products / gallery / oe 三页共用 */
(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function oeHtml(oes,max){
    if(!oes||!oes.length)return '<span class="oe-sub">见数据来源</span>';
    max=max||3;
    var rest=oes.slice(1);
    return '<span class="oe-main">'+esc(oes[0])+'</span>'+
      rest.slice(0,max).map(function(o){return '<span class="oe-sub">'+esc(o)+'</span>'}).join('')+
      (rest.length>max?'<span class="oe-more" title="'+esc(rest.slice(max).join(' / '))+'">+'+(rest.length-max)+' 交叉号</span>':'');
  }
  function card(r,opt){
    opt=opt||{};
    var img=r.img
      ? '<a class="pcard-media" href="assets/'+esc(r.img)+'" data-zoom data-src="assets/'+esc(r.img)+'" data-title="'+esc(r.m)+'" data-oe="'+esc((r.oe&&r.oe[0])||'')+'" data-note="'+esc((r.y||'')+' · '+(r.b||'')+' · 来源 '+(r.src||''))+'" title="点击查看高清大图"><img src="assets/'+esc(r.img)+'" alt="'+esc(r.m)+' 方向机产品图" loading="lazy"><span class="pcard-zoom">点击看高清大图</span></a>'
      : '<div class="pcard-media"><div class="pcard-empty">暂无产品图 · 可带 OE 号询价</div></div>';
    var first=(r.oe&&r.oe[0])||'';
    var meta=[];
    if(r.yb)meta.push('<b>厂家型号</b> '+esc(r.yb));
    if(r.src)meta.push('来源 '+esc(r.src));
    return '<article class="pcard">'+img+
      '<div class="pcard-body">'+
        '<div class="pcard-top"><span class="pcard-brand">'+esc(r.b||'')+'</span><span class="pcard-no">#'+esc(r.n)+'</span></div>'+
        '<h3 class="pcard-title">'+esc(r.m||'')+'</h3>'+
        '<div class="pcard-year">'+esc(r.y||'年款待核')+'</div>'+
        '<div class="pcard-oe">'+oeHtml(r.oe,opt.oeMax||3)+'</div>'+
        (meta.length?'<div class="pcard-meta">'+meta.join(' · ')+'</div>':'')+
        '<div class="pcard-foot"><span class="pcard-src">'+(opt.foot||'OE 精确匹配')+'</span><a class="qbtn'+(opt.ghost?' ghost':'')+'" href="contact.html?oe='+encodeURIComponent(first)+'">带号询价 →</a></div>'+
      '</div></article>';
  }
  function create(gridId,moreId,builder,pageSize){
    var grid=document.getElementById(gridId),more=document.getElementById(moreId);
    var size=pageSize||48,shown=size;
    function drawMore(rows){
      if(!more)return;
      if(rows.length<=shown){more.innerHTML=rows.length?'<span>已显示全部 '+rows.length+' 款</span>':'';return;}
      more.innerHTML='<button type="button">加载更多（还有 '+(rows.length-shown)+' 款）</button><div style="margin-top:8px"><span>已显示 '+shown+' / '+rows.length+' 款</span></div>';
      more.querySelector('button').addEventListener('click',function(){
        shown+=size;
        grid.insertAdjacentHTML('beforeend',rows.slice(shown-size,shown).map(builder).join(''));
        drawMore(rows);
      });
    }
    return function(rows){
      shown=size;
      grid.innerHTML=rows.slice(0,shown).map(builder).join('');
      drawMore(rows);
    };
  }
  window.CardGrid={esc:esc,oeHtml:oeHtml,card:card,create:create};
})();
