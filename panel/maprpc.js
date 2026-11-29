/* Map data loader: city-map vector data is served by a rate-limited database function, not by public files. */
(function(){
  var URL_='https://ddjdejmzuucdbsprigbz.supabase.co', KEY='sb_publishable_cAUPNPGXZyrRY5-UN2wI5w_dERXX7hE';
  window.SPMapGet=function(u){
    var m=/([^\/]+)\.json(\?.*)?$/.exec(String(u)); if(!m) return Promise.reject(new Error('bad key'));
    return fetch(URL_+'/rest/v1/rpc/map_get',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify({p_key:m[1]})})
      .then(function(r){ if(!r.ok) throw new Error('map '+r.status); return r.json(); })
      .then(function(d){ if(d===null) throw new Error('nokey'); return d; });
  };
})();
