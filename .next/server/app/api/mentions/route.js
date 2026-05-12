(()=>{var e={};e.id=962,e.ids=[962],e.modules={399:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},8893:e=>{"use strict";e.exports=require("buffer")},4770:e=>{"use strict";e.exports=require("crypto")},7702:e=>{"use strict";e.exports=require("events")},2048:e=>{"use strict";e.exports=require("fs")},2615:e=>{"use strict";e.exports=require("http")},8791:e=>{"use strict";e.exports=require("https")},8216:e=>{"use strict";e.exports=require("net")},9801:e=>{"use strict";e.exports=require("os")},5315:e=>{"use strict";e.exports=require("path")},6162:e=>{"use strict";e.exports=require("stream")},2452:e=>{"use strict";e.exports=require("tls")},7360:e=>{"use strict";e.exports=require("url")},1568:e=>{"use strict";e.exports=require("zlib")},3739:()=>{},8519:(e,t,r)=>{"use strict";r.r(t),r.d(t,{originalPathname:()=>R,patchFetch:()=>x,requestAsyncStorage:()=>E,routeModule:()=>c,serverHooks:()=>l,staticGenerationAsyncStorage:()=>m});var s={};r.r(s),r.d(s,{GET:()=>p});var i=r(9303),n=r(8716),o=r(670),a=r(7070),u=r(5748);async function p(e){let{searchParams:t}=e.nextUrl,r=t.get("source"),s=t.get("sentiment"),i=Math.min(parseInt(t.get("limit")??"100"),500),n=parseInt(t.get("offset")??"0");try{let e,t;return r&&s?({rows:e}=await (0,u.i)`
        SELECT * FROM mentions
        WHERE source = ${r} AND sentiment = ${s}
        ORDER BY created_at DESC
        LIMIT ${i} OFFSET ${n}
      `,{rows:[t]}=await (0,u.i)`
        SELECT COUNT(*)::int AS total FROM mentions
        WHERE source = ${r} AND sentiment = ${s}
      `):r?({rows:e}=await (0,u.i)`
        SELECT * FROM mentions
        WHERE source = ${r}
        ORDER BY created_at DESC
        LIMIT ${i} OFFSET ${n}
      `,{rows:[t]}=await (0,u.i)`
        SELECT COUNT(*)::int AS total FROM mentions WHERE source = ${r}
      `):s?({rows:e}=await (0,u.i)`
        SELECT * FROM mentions
        WHERE sentiment = ${s}
        ORDER BY created_at DESC
        LIMIT ${i} OFFSET ${n}
      `,{rows:[t]}=await (0,u.i)`
        SELECT COUNT(*)::int AS total FROM mentions WHERE sentiment = ${s}
      `):({rows:e}=await (0,u.i)`
        SELECT * FROM mentions
        ORDER BY created_at DESC
        LIMIT ${i} OFFSET ${n}
      `,{rows:[t]}=await (0,u.i)`
        SELECT COUNT(*)::int AS total FROM mentions
      `),a.NextResponse.json({mentions:e,total:t?.total??0})}catch(e){return console.error("Mentions query error:",e),a.NextResponse.json({error:"Database error"},{status:500})}}let c=new i.AppRouteRouteModule({definition:{kind:n.x.APP_ROUTE,page:"/api/mentions/route",pathname:"/api/mentions",filename:"route",bundlePath:"app/api/mentions/route"},resolvedPagePath:"/Users/lexi.monaghan/Desktop/Fav Mentions/src/app/api/mentions/route.ts",nextConfigOutput:"",userland:s}),{requestAsyncStorage:E,staticGenerationAsyncStorage:m,serverHooks:l}=c,R="/api/mentions/route";function x(){return(0,o.patchFetch)({serverHooks:l,staticGenerationAsyncStorage:m})}},5748:(e,t,r)=>{"use strict";r.d(t,{i:()=>s.i6});var s=r(6923)}};var t=require("../../../webpack-runtime.js");t.C(e);var r=e=>t(t.s=e),s=t.X(0,[276,970],()=>r(8519));module.exports=s})();