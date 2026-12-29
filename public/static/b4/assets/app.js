var Cg=Object.defineProperty;var Ng=(e,t,n)=>{for(var a in t)Cg(e,a,{get:t[a],set:n[a],enumerable:!0,configurable:!0})};var pa={};Ng(pa,{unstable_now:()=>Mt,unstable_IdlePriority:()=>Yr,unstable_ImmediatePriority:()=>Xr,unstable_LowPriority:()=>Jr,unstable_NormalPriority:()=>ma,unstable_Profiling:()=>Tp,unstable_UserBlockingPriority:()=>Kr,unstable_cancelCallback:()=>Wr,unstable_forceFrameRate:()=>Rp,unstable_getCurrentPriorityLevel:()=>eo,unstable_next:()=>zp,unstable_requestPaint:()=>to,unstable_runWithPriority:()=>Op,unstable_scheduleCallback:()=>ba,unstable_shouldYield:()=>no,unstable_wrapCallback:()=>Gp},{unstable_now:(bv)=>Mt=bv,unstable_IdlePriority:(bv)=>Yr=bv,unstable_ImmediatePriority:(bv)=>Xr=bv,unstable_LowPriority:(bv)=>Jr=bv,unstable_NormalPriority:(bv)=>ma=bv,unstable_Profiling:(bv)=>Tp=bv,unstable_UserBlockingPriority:(bv)=>Kr=bv,unstable_cancelCallback:(bv)=>Wr=bv,unstable_forceFrameRate:(bv)=>Rp=bv,unstable_getCurrentPriorityLevel:(bv)=>eo=bv,unstable_next:(bv)=>zp=bv,unstable_requestPaint:(bv)=>to=bv,unstable_runWithPriority:(bv)=>Op=bv,unstable_scheduleCallback:(bv)=>ba=bv,unstable_shouldYield:(bv)=>no=bv,unstable_wrapCallback:(bv)=>Gp=bv});var Dg=Symbol.for("react.strict_mode");var vp={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Tg=Object.assign,Sp={};function fi(e,t,n){this.props=e,this.context=t,this.refs=Sp,this.updater=n||vp}fi.prototype.isReactComponent={};fi.prototype.setState=function(e,t){if(typeof e!=="object"&&typeof e!=="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};fi.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function wp(){}wp.prototype=fi.prototype;function kp(e,t,n){this.props=e,this.context=t,this.refs=Sp,this.updater=n||vp}var yc=kp.prototype=new wp;yc.constructor=kp;Tg(yc,fi.prototype);yc.isPureReactComponent=!0;var pi={H:null,A:null,T:null,S:null};var xc=Dg;var Pr=pi;var Gt=function(e,t){return pi.H.useCallback(e,t)};var Ft=function(e,t){return pi.H.useEffect(e,t)};var I=function(e){return pi.H.useRef(e)},q=function(e){return pi.H.useState(e)};var vc="19.2.5";function Hb(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Hb)}catch(e){console.error(e)}}function wc(e,t){var n=e.length;e.push(t);e:for(;0<n;){var a=n-1>>>1,l=e[a];if(0<Ur(l,t))e[a]=t,e[n]=l,n=a;else break e}}function Qt(e){return e.length===0?null:e[0]}function Zr(e){if(e.length===0)return null;var t=e[0],n=e.pop();if(n!==t){e[0]=n;e:for(var a=0,l=e.length,i=l>>>1;a<i;){var r=2*(a+1)-1,s=e[r],c=r+1,f=e[c];if(0>Ur(s,n))c<l&&0>Ur(f,s)?(e[a]=f,e[c]=n,a=c):(e[a]=s,e[r]=n,a=r);else if(c<l&&0>Ur(f,n))e[a]=f,e[c]=n,a=c;else break e}}return t}function Ur(e,t){var n=e.sortIndex-t.sortIndex;return n!==0?n:e.id-t.id}var Mt=void 0;if(typeof performance==="object"&&typeof performance.now==="function")kc=performance,Mt=function(){return kc.now()};else jr=Date,Ac=jr.now(),Mt=function(){return jr.now()-Ac};var kc,jr,Ac,rn=[],Gn=[],Rg=1,St=null,Ue=3,Bc=!1,mi=!1,bi=!1,Ec=!1,Lp=typeof setTimeout==="function"?setTimeout:null,Ep=typeof clearTimeout==="function"?clearTimeout:null,Bp=typeof setImmediate<"u"?setImmediate:null;function Qr(e){for(var t=Qt(Gn);t!==null;){if(t.callback===null)Zr(Gn);else if(t.startTime<=e)Zr(Gn),t.sortIndex=t.expirationTime,wc(rn,t);else break;t=Qt(Gn)}}function Cc(e){if(bi=!1,Qr(e),!mi)if(Qt(rn)!==null)mi=!0,ll||(ll=!0,al());else{var t=Qt(Gn);t!==null&&Nc(Cc,t.startTime-e)}}var ll=!1,hi=-1,Cp=5,Np=-1;function Dp(){return Ec?!0:pa.unstable_now()-Np<Cp?!1:!0}function Sc(){if(Ec=!1,ll){var e=pa.unstable_now();Np=e;var t=!0;try{e:{mi=!1,bi&&(bi=!1,Ep(hi),hi=-1),Bc=!0;var n=Ue;try{t:{Qr(e);for(St=Qt(rn);St!==null&&!(St.expirationTime>e&&Dp());){var a=St.callback;if(typeof a==="function"){St.callback=null,Ue=St.priorityLevel;var l=a(St.expirationTime<=e);if(e=pa.unstable_now(),typeof l==="function"){St.callback=l,Qr(e),t=!0;break t}St===Qt(rn)&&Zr(rn),Qr(e)}else Zr(rn);St=Qt(rn)}if(St!==null)t=!0;else{var i=Qt(Gn);i!==null&&Nc(Cc,i.startTime-e),t=!1}}break e}finally{St=null,Ue=n,Bc=!1}t=void 0}}finally{t?al():ll=!1}}}var al;if(typeof Bp==="function")al=function(){Bp(Sc)};else if(typeof MessageChannel<"u")$r=new MessageChannel,Lc=$r.port2,$r.port1.onmessage=Sc,al=function(){Lc.postMessage(null)};else al=function(){Lp(Sc,0)};var $r,Lc;function Nc(e,t){hi=Lp(function(){e(pa.unstable_now())},t)}var Yr=5,Xr=1,Jr=4,ma=3,Tp=null,Kr=2,Wr=function(e){e.callback=null},Rp=function(e){0>e||125<e?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):Cp=0<e?Math.floor(1000/e):5},eo=function(){return Ue},zp=function(e){switch(Ue){case 1:case 2:case 3:var t=3;break;default:t=Ue}var n=Ue;Ue=t;try{return e()}finally{Ue=n}},to=function(){Ec=!0},Op=function(e,t){switch(e){case 1:case 2:case 3:case 4:case 5:break;default:e=3}var n=Ue;Ue=e;try{return t()}finally{Ue=n}},ba=function(e,t,n){var a=pa.unstable_now();switch(typeof n==="object"&&n!==null?(n=n.delay,n=typeof n==="number"&&0<n?a+n:a):n=a,e){case 1:var l=-1;break;case 2:l=250;break;case 5:l=1073741823;break;case 4:l=1e4;break;default:l=5000}return l=n+l,e={id:Rg++,callback:t,priorityLevel:e,startTime:n,expirationTime:l,sortIndex:-1},n>a?(e.sortIndex=n,wc(Gn,e),Qt(rn)===null&&e===Qt(Gn)&&(bi?(Ep(hi),hi=-1):bi=!0,Nc(Cc,n-a))):(e.sortIndex=l,wc(rn,e),mi||Bc||(mi=!0,ll||(ll=!0,al()))),e},no=Dp,Gp=function(e){var t=Ue;return function(){var n=Ue;Ue=t;try{return e.apply(this,arguments)}finally{Ue=n}}};function Mp(){if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!=="function")return;try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Mp)}catch(e){console.error(e)}}function Fp(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Fn(){}var zg={d:{f:Fn,r:function(){throw Error(Fp(522))},D:Fn,C:Fn,L:Fn,m:Fn,X:Fn,S:Fn,M:Fn},p:0,findDOMNode:null},Og=Symbol.for("react.portal");function Gg(e,t,n){var a=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:Og,key:a==null?null:""+a,children:e,containerInfo:t,implementation:n}}var Dc=zg,il=function(e,t){var n=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)throw Error(Fp(299));return Gg(e,t,null,n)};Mp();function k(e){var t="https://react.dev/errors/"+e;if(1<arguments.length){t+="?args[]="+encodeURIComponent(arguments[1]);for(var n=2;n<arguments.length;n++)t+="&args[]="+encodeURIComponent(arguments[n])}return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function Mg(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function ir(e){var t=e,n=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,(t.flags&4098)!==0&&(n=t.return),e=t.return;while(e)}return t.tag===3?n:null}function o0(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function s0(e){if(e.tag===31){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function qp(e){if(ir(e)!==e)throw Error(k(188))}function qg(e){var t=e.alternate;if(!t){if(t=ir(e),t===null)throw Error(k(188));return t!==e?null:e}for(var n=e,a=t;;){var l=n.return;if(l===null)break;var i=l.alternate;if(i===null){if(a=l.return,a!==null){n=a;continue}break}if(l.child===i.child){for(i=l.child;i;){if(i===n)return qp(l),e;if(i===a)return qp(l),t;i=i.sibling}throw Error(k(188))}if(n.return!==a.return)n=l,a=i;else{for(var r=!1,s=l.child;s;){if(s===n){r=!0,n=l,a=i;break}if(s===a){r=!0,a=l,n=i;break}s=s.sibling}if(!r){for(s=i.child;s;){if(s===n){r=!0,n=i,a=l;break}if(s===a){r=!0,a=i,n=l;break}s=s.sibling}if(!r)throw Error(k(189))}}if(n.alternate!==a)throw Error(k(190))}if(n.tag!==3)throw Error(k(188));return n.stateNode.current===n?e:t}function c0(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e;for(e=e.child;e!==null;){if(t=c0(e),t!==null)return t;e=e.sibling}return null}var me=Object.assign,_g=Symbol.for("react.element"),ao=Symbol.for("react.transitional.element"),ki=Symbol.for("react.portal"),ul=Symbol.for("react.fragment"),d0=Symbol.for("react.strict_mode"),cd=Symbol.for("react.profiler"),u0=Symbol.for("react.consumer"),mn=Symbol.for("react.context"),ru=Symbol.for("react.forward_ref"),dd=Symbol.for("react.suspense"),ud=Symbol.for("react.suspense_list"),ou=Symbol.for("react.memo"),Mn=Symbol.for("react.lazy"),fd=Symbol.for("react.activity"),Ig=Symbol.for("react.memo_cache_sentinel"),_p=Symbol.iterator;function gi(e){if(e===null||typeof e!=="object")return null;return e=_p&&e[_p]||e["@@iterator"],typeof e==="function"?e:null}var Hg=Symbol.for("react.client.reference");function pd(e){if(e==null)return null;if(typeof e==="function")return e.$$typeof===Hg?null:e.displayName||e.name||null;if(typeof e==="string")return e;switch(e){case ul:return"Fragment";case cd:return"Profiler";case d0:return"StrictMode";case dd:return"Suspense";case ud:return"SuspenseList";case fd:return"Activity"}if(typeof e==="object")switch(e.$$typeof){case ki:return"Portal";case mn:return e.displayName||"Context";case u0:return(e._context.displayName||"Context")+".Consumer";case ru:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case ou:return t=e.displayName||null,t!==null?t:pd(e.type)||"Memo";case Mn:t=e._payload,e=e._init;try{return pd(e(t))}catch(n){}}return null}var Ai=Array.isArray,H=Pr,ae=Dc,wa={pending:!1,data:null,method:null,action:null},md=[],fl=-1;function Jt(e){return{current:e}}function ze(e){0>fl||(e.current=md[fl],md[fl]=null,fl--)}function ue(e,t){fl++,md[fl]=e.current,e.current=t}var Xt=Jt(null),ji=Jt(null),Zn=Jt(null),Oo=Jt(null);function Go(e,t){switch(ue(Zn,t),ue(ji,e),ue(Xt,null),t.nodeType){case 9:case 11:e=(e=t.documentElement)?(e=e.namespaceURI)?Um(e):0:0;break;default:if(e=t.tagName,t=t.namespaceURI)t=Um(t),e=Db(t,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}ze(Xt),ue(Xt,e)}function Dl(){ze(Xt),ze(ji),ze(Zn)}function bd(e){e.memoizedState!==null&&ue(Oo,e);var t=Xt.current,n=Db(t,e.type);t!==n&&(ue(ji,e),ue(Xt,n))}function Fo(e){ji.current===e&&(ze(Xt),ze(ji)),Oo.current===e&&(ze(Oo),nr._currentValue=wa)}var Tc,Ip;function ga(e){if(Tc===void 0)try{throw Error()}catch(n){var t=n.stack.trim().match(/\n( *(at )?)/);Tc=t&&t[1]||"",Ip=-1<n.stack.indexOf(`
    at`)?" (<anonymous>)":-1<n.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Tc+e+Ip}var Rc=!1;function zc(e,t){if(!e||Rc)return"";Rc=!0;var n=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var a={DetermineComponentFrameRoot:function(){try{if(t){var x=function(){throw Error()};if(Object.defineProperty(x.prototype,"props",{set:function(){throw Error()}}),typeof Reflect==="object"&&Reflect.construct){try{Reflect.construct(x,[])}catch(h){var b=h}Reflect.construct(e,[],x)}else{try{x.call()}catch(h){b=h}e.call(x.prototype)}}else{try{throw Error()}catch(h){b=h}(x=e())&&typeof x.catch==="function"&&x.catch(function(){})}}catch(h){if(h&&b&&typeof h.stack==="string")return[h.stack,b.stack]}return[null,null]}};a.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var l=Object.getOwnPropertyDescriptor(a.DetermineComponentFrameRoot,"name");l&&l.configurable&&Object.defineProperty(a.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var i=a.DetermineComponentFrameRoot(),r=i[0],s=i[1];if(r&&s){var c=r.split(`
`),f=s.split(`
`);for(l=a=0;a<c.length&&!c[a].includes("DetermineComponentFrameRoot");)a++;for(;l<f.length&&!f[l].includes("DetermineComponentFrameRoot");)l++;if(a===c.length||l===f.length)for(a=c.length-1,l=f.length-1;1<=a&&0<=l&&c[a]!==f[l];)l--;for(;1<=a&&0<=l;a--,l--)if(c[a]!==f[l]){if(a!==1||l!==1)do if(a--,l--,0>l||c[a]!==f[l]){var y=`
`+c[a].replace(" at new "," at ");return e.displayName&&y.includes("<anonymous>")&&(y=y.replace("<anonymous>",e.displayName)),y}while(1<=a&&0<=l);break}}}finally{Rc=!1,Error.prepareStackTrace=n}return(n=e?e.displayName||e.name:"")?ga(n):""}function Vg(e,t){switch(e.tag){case 26:case 27:case 5:return ga(e.type);case 16:return ga("Lazy");case 13:return e.child!==t&&t!==null?ga("Suspense Fallback"):ga("Suspense");case 19:return ga("SuspenseList");case 0:case 15:return zc(e.type,!1);case 11:return zc(e.type.render,!1);case 1:return zc(e.type,!0);case 31:return ga("Activity");default:return""}}function Hp(e){try{var t="",n=null;do t+=Vg(e,n),n=e,e=e.return;while(e);return t}catch(a){return`
Error generating stack: `+a.message+`
`+a.stack}}var hd=Object.prototype.hasOwnProperty,su=ba,Oc=Wr,Pg=no,Ug=to,ut=Mt,jg=eo,f0=Xr,p0=Kr,Mo=ma,Qg=Jr,m0=Yr,$g=void 0,Zg=void 0,rr=null,ft=null;function Pn(e){if(typeof $g==="function"&&Zg(e),ft&&typeof ft.setStrictMode==="function")try{ft.setStrictMode(rr,e)}catch(t){}}var pt=Math.clz32?Math.clz32:Jg,{log:Yg,LN2:Xg}=Math;function Jg(e){return e>>>=0,e===0?32:31-(Yg(e)/Xg|0)|0}var lo=256,io=262144,ro=4194304;function ya(e){var t=e&42;if(t!==0)return t;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&261888;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function cs(e,t,n){var a=e.pendingLanes;if(a===0)return 0;var l=0,i=e.suspendedLanes,r=e.pingedLanes;e=e.warmLanes;var s=a&134217727;return s!==0?(a=s&~i,a!==0?l=ya(a):(r&=s,r!==0?l=ya(r):n||(n=s&~e,n!==0&&(l=ya(n))))):(s=a&~i,s!==0?l=ya(s):r!==0?l=ya(r):n||(n=a&~e,n!==0&&(l=ya(n)))),l===0?0:t!==0&&t!==l&&(t&i)===0&&(i=l&-l,n=t&-t,i>=n||i===32&&(n&4194048)!==0)?t:l}function or(e,t){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&t)===0}function Kg(e,t){switch(e){case 1:case 2:case 4:case 8:case 64:return t+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5000;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function b0(){var e=ro;return ro<<=1,(ro&62914560)===0&&(ro=4194304),e}function Gc(e){for(var t=[],n=0;31>n;n++)t.push(e);return t}function ds(e,t){e.pendingLanes|=t,t!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function Wg(e,t,n,a,l,i){var r=e.pendingLanes;e.pendingLanes=n,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=n,e.entangledLanes&=n,e.errorRecoveryDisabledLanes&=n,e.shellSuspendCounter=0;var{entanglements:s,expirationTimes:c,hiddenUpdates:f}=e;for(n=r&~n;0<n;){var y=31-pt(n),x=1<<y;s[y]=0,c[y]=-1;var b=f[y];if(b!==null)for(f[y]=null,y=0;y<b.length;y++){var h=b[y];h!==null&&(h.lane&=-536870913)}n&=~x}a!==0&&h0(e,a,0),i!==0&&l===0&&e.tag!==0&&(e.suspendedLanes|=i&~(r&~t))}function h0(e,t,n){e.pendingLanes|=t,e.suspendedLanes&=~t;var a=31-pt(t);e.entangledLanes|=t,e.entanglements[a]=e.entanglements[a]|1073741824|n&261930}function g0(e,t){var n=e.entangledLanes|=t;for(e=e.entanglements;n;){var a=31-pt(n),l=1<<a;l&t|e[a]&t&&(e[a]|=t),n&=~l}}function y0(e,t){var n=t&-t;return n=(n&42)!==0?1:x0(n),(n&(e.suspendedLanes|t))!==0?0:n}function x0(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function cu(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function v0(){var e=ae.p;if(e!==0)return e;return e=window.event,e===void 0?32:_b(e.type)}function Vp(e,t){var n=ae.p;try{return ae.p=e,t()}finally{ae.p=n}}var ia=Math.random().toString(36).slice(2),qe="__reactFiber$"+ia,tt="__reactProps$"+ia,sr="__reactContainer$"+ia,gd="__reactEvents$"+ia,ey="__reactListeners$"+ia,ty="__reactHandles$"+ia,Pp="__reactResources$"+ia,cr="__reactMarker$"+ia;function du(e){delete e[qe],delete e[tt],delete e[gd],delete e[ey],delete e[ty]}function pl(e){var t=e[qe];if(t)return t;for(var n=e.parentNode;n;){if(t=n[sr]||n[qe]){if(n=t.alternate,t.child!==null||n!==null&&n.child!==null)for(e=Ym(e);e!==null;){if(n=e[qe])return n;e=Ym(e)}return t}e=n,n=e.parentNode}return null}function Hl(e){if(e=e[qe]||e[sr]){var t=e.tag;if(t===5||t===6||t===13||t===31||t===26||t===27||t===3)return e}return null}function Bi(e){var t=e.tag;if(t===5||t===26||t===27||t===6)return e.stateNode;throw Error(k(33))}function kl(e){var t=e[Pp];return t||(t=e[Pp]={hoistableStyles:new Map,hoistableScripts:new Map}),t}function Re(e){e[cr]=!0}var S0=new Set,w0={};function Oa(e,t){Tl(e,t),Tl(e+"Capture",t)}function Tl(e,t){w0[e]=t;for(e=0;e<t.length;e++)S0.add(t[e])}var ny=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Up={},jp={};function ay(e){if(hd.call(jp,e))return!0;if(hd.call(Up,e))return!1;if(ny.test(e))return jp[e]=!0;return Up[e]=!0,!1}function yo(e,t,n){if(ay(t))if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":e.removeAttribute(t);return;case"boolean":var a=t.toLowerCase().slice(0,5);if(a!=="data-"&&a!=="aria-"){e.removeAttribute(t);return}}e.setAttribute(t,""+n)}}function oo(e,t,n){if(n===null)e.removeAttribute(t);else{switch(typeof n){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(t);return}e.setAttribute(t,""+n)}}function on(e,t,n,a){if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(n);return}e.setAttributeNS(t,n,""+a)}}function kt(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function k0(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function ly(e,t,n){var a=Object.getOwnPropertyDescriptor(e.constructor.prototype,t);if(!e.hasOwnProperty(t)&&typeof a<"u"&&typeof a.get==="function"&&typeof a.set==="function"){var{get:l,set:i}=a;return Object.defineProperty(e,t,{configurable:!0,get:function(){return l.call(this)},set:function(r){n=""+r,i.call(this,r)}}),Object.defineProperty(e,t,{enumerable:a.enumerable}),{getValue:function(){return n},setValue:function(r){n=""+r},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function yd(e){if(!e._valueTracker){var t=k0(e)?"checked":"value";e._valueTracker=ly(e,t,""+e[t])}}function A0(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var n=t.getValue(),a="";return e&&(a=k0(e)?e.checked?"true":"false":e.value),e=a,e!==n?(t.setValue(e),!0):!1}function qo(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch(t){return e.body}}var iy=/[\n"\\]/g;function Lt(e){return e.replace(iy,function(t){return"\\"+t.charCodeAt(0).toString(16)+" "})}function xd(e,t,n,a,l,i,r,s){if(e.name="",r!=null&&typeof r!=="function"&&typeof r!=="symbol"&&typeof r!=="boolean"?e.type=r:e.removeAttribute("type"),t!=null)if(r==="number"){if(t===0&&e.value===""||e.value!=t)e.value=""+kt(t)}else e.value!==""+kt(t)&&(e.value=""+kt(t));else r!=="submit"&&r!=="reset"||e.removeAttribute("value");t!=null?vd(e,r,kt(t)):n!=null?vd(e,r,kt(n)):a!=null&&e.removeAttribute("value"),l==null&&i!=null&&(e.defaultChecked=!!i),l!=null&&(e.checked=l&&typeof l!=="function"&&typeof l!=="symbol"),s!=null&&typeof s!=="function"&&typeof s!=="symbol"&&typeof s!=="boolean"?e.name=""+kt(s):e.removeAttribute("name")}function B0(e,t,n,a,l,i,r,s){if(i!=null&&typeof i!=="function"&&typeof i!=="symbol"&&typeof i!=="boolean"&&(e.type=i),t!=null||n!=null){if(!(i!=="submit"&&i!=="reset"||t!==void 0&&t!==null)){yd(e);return}n=n!=null?""+kt(n):"",t=t!=null?""+kt(t):n,s||t===e.value||(e.value=t),e.defaultValue=t}a=a!=null?a:l,a=typeof a!=="function"&&typeof a!=="symbol"&&!!a,e.checked=s?e.checked:!!a,e.defaultChecked=!!a,r!=null&&typeof r!=="function"&&typeof r!=="symbol"&&typeof r!=="boolean"&&(e.name=r),yd(e)}function vd(e,t,n){t==="number"&&qo(e.ownerDocument)===e||e.defaultValue===""+n||(e.defaultValue=""+n)}function Al(e,t,n,a){if(e=e.options,t){t={};for(var l=0;l<n.length;l++)t["$"+n[l]]=!0;for(n=0;n<e.length;n++)l=t.hasOwnProperty("$"+e[n].value),e[n].selected!==l&&(e[n].selected=l),l&&a&&(e[n].defaultSelected=!0)}else{n=""+kt(n),t=null;for(l=0;l<e.length;l++){if(e[l].value===n){e[l].selected=!0,a&&(e[l].defaultSelected=!0);return}t!==null||e[l].disabled||(t=e[l])}t!==null&&(t.selected=!0)}}function L0(e,t,n){if(t!=null&&(t=""+kt(t),t!==e.value&&(e.value=t),n==null)){e.defaultValue!==t&&(e.defaultValue=t);return}e.defaultValue=n!=null?""+kt(n):""}function E0(e,t,n,a){if(t==null){if(a!=null){if(n!=null)throw Error(k(92));if(Ai(a)){if(1<a.length)throw Error(k(93));a=a[0]}n=a}n==null&&(n=""),t=n}n=kt(t),e.defaultValue=n,a=e.textContent,a===n&&a!==""&&a!==null&&(e.value=a),yd(e)}function Rl(e,t){if(t){var n=e.firstChild;if(n&&n===e.lastChild&&n.nodeType===3){n.nodeValue=t;return}}e.textContent=t}var ry=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Qp(e,t,n){var a=t.indexOf("--")===0;n==null||typeof n==="boolean"||n===""?a?e.setProperty(t,""):t==="float"?e.cssFloat="":e[t]="":a?e.setProperty(t,n):typeof n!=="number"||n===0||ry.has(t)?t==="float"?e.cssFloat=n:e[t]=(""+n).trim():e[t]=n+"px"}function C0(e,t,n){if(t!=null&&typeof t!=="object")throw Error(k(62));if(e=e.style,n!=null){for(var a in n)!n.hasOwnProperty(a)||t!=null&&t.hasOwnProperty(a)||(a.indexOf("--")===0?e.setProperty(a,""):a==="float"?e.cssFloat="":e[a]="");for(var l in t)a=t[l],t.hasOwnProperty(l)&&n[l]!==a&&Qp(e,l,a)}else for(var i in t)t.hasOwnProperty(i)&&Qp(e,i,t[i])}function uu(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var oy=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),sy=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function xo(e){return sy.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function bn(){}var Sd=null;function fu(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var ml=null,Bl=null;function $p(e){var t=Hl(e);if(t&&(e=t.stateNode)){var n=e[tt]||null;e:switch(e=t.stateNode,t.type){case"input":if(xd(e,n.value,n.defaultValue,n.defaultValue,n.checked,n.defaultChecked,n.type,n.name),t=n.name,n.type==="radio"&&t!=null){for(n=e;n.parentNode;)n=n.parentNode;n=n.querySelectorAll('input[name="'+Lt(""+t)+'"][type="radio"]');for(t=0;t<n.length;t++){var a=n[t];if(a!==e&&a.form===e.form){var l=a[tt]||null;if(!l)throw Error(k(90));xd(a,l.value,l.defaultValue,l.defaultValue,l.checked,l.defaultChecked,l.type,l.name)}}for(t=0;t<n.length;t++)a=n[t],a.form===e.form&&A0(a)}break e;case"textarea":L0(e,n.value,n.defaultValue);break e;case"select":t=n.value,t!=null&&Al(e,!!n.multiple,t,!1)}}}var Fc=!1;function N0(e,t,n){if(Fc)return e(t,n);Fc=!0;try{var a=e(t);return a}finally{if(Fc=!1,ml!==null||Bl!==null){if(ws(),ml&&(t=ml,e=Bl,Bl=ml=null,$p(t),e))for(t=0;t<e.length;t++)$p(e[t])}}}function Qi(e,t){var n=e.stateNode;if(n===null)return null;var a=n[tt]||null;if(a===null)return null;n=a[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(a=!a.disabled)||(e=e.type,a=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!a;break e;default:e=!1}if(e)return null;if(n&&typeof n!=="function")throw Error(k(231,t,typeof n));return n}var vn=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),wd=!1;if(vn)try{xa={},Object.defineProperty(xa,"passive",{get:function(){wd=!0}}),window.addEventListener("test",xa,xa),window.removeEventListener("test",xa,xa)}catch(e){wd=!1}var xa,Un=null,pu=null,vo=null;function D0(){if(vo)return vo;var e,t=pu,n=t.length,a,l="value"in Un?Un.value:Un.textContent,i=l.length;for(e=0;e<n&&t[e]===l[e];e++);var r=n-e;for(a=1;a<=r&&t[n-a]===l[i-a];a++);return vo=l.slice(e,1<a?1-a:void 0)}function So(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function so(){return!0}function Zp(){return!1}function nt(e){function t(n,a,l,i,r){this._reactName=n,this._targetInst=l,this.type=a,this.nativeEvent=i,this.target=r,this.currentTarget=null;for(var s in e)e.hasOwnProperty(s)&&(n=e[s],this[s]=n?n(i):i[s]);return this.isDefaultPrevented=(i.defaultPrevented!=null?i.defaultPrevented:i.returnValue===!1)?so:Zp,this.isPropagationStopped=Zp,this}return me(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var n=this.nativeEvent;n&&(n.preventDefault?n.preventDefault():typeof n.returnValue!=="unknown"&&(n.returnValue=!1),this.isDefaultPrevented=so)},stopPropagation:function(){var n=this.nativeEvent;n&&(n.stopPropagation?n.stopPropagation():typeof n.cancelBubble!=="unknown"&&(n.cancelBubble=!0),this.isPropagationStopped=so)},persist:function(){},isPersistent:so}),t}var Ga={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},us=nt(Ga),dr=me({},Ga,{view:0,detail:0}),cy=nt(dr),Mc,qc,yi,fs=me({},dr,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:mu,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){if("movementX"in e)return e.movementX;return e!==yi&&(yi&&e.type==="mousemove"?(Mc=e.screenX-yi.screenX,qc=e.screenY-yi.screenY):qc=Mc=0,yi=e),Mc},movementY:function(e){return"movementY"in e?e.movementY:qc}}),Yp=nt(fs),dy=me({},fs,{dataTransfer:0}),uy=nt(dy),fy=me({},dr,{relatedTarget:0}),_c=nt(fy),py=me({},Ga,{animationName:0,elapsedTime:0,pseudoElement:0}),my=nt(py),by=me({},Ga,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),hy=nt(by),gy=me({},Ga,{data:0}),Xp=nt(gy),yy={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},xy={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},vy={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Sy(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=vy[e])?!!t[e]:!1}function mu(){return Sy}var wy=me({},dr,{key:function(e){if(e.key){var t=yy[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=So(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?xy[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:mu,charCode:function(e){return e.type==="keypress"?So(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?So(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),ky=nt(wy),Ay=me({},fs,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Jp=nt(Ay),By=me({},dr,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:mu}),Ly=nt(By),Ey=me({},Ga,{propertyName:0,elapsedTime:0,pseudoElement:0}),Cy=nt(Ey),Ny=me({},fs,{deltaX:function(e){return"deltaX"in e?e.deltaX:("wheelDeltaX"in e)?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:("wheelDeltaY"in e)?-e.wheelDeltaY:("wheelDelta"in e)?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),Dy=nt(Ny),Ty=me({},Ga,{newState:0,oldState:0}),Ry=nt(Ty),zy=[9,13,27,32],bu=vn&&"CompositionEvent"in window,Ri=null;vn&&"documentMode"in document&&(Ri=document.documentMode);var Oy=vn&&"TextEvent"in window&&!Ri,T0=vn&&(!bu||Ri&&8<Ri&&11>=Ri),Kp=String.fromCharCode(32),Wp=!1;function R0(e,t){switch(e){case"keyup":return zy.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function z0(e){return e=e.detail,typeof e==="object"&&"data"in e?e.data:null}var bl=!1;function Gy(e,t){switch(e){case"compositionend":return z0(t);case"keypress":if(t.which!==32)return null;return Wp=!0,Kp;case"textInput":return e=t.data,e===Kp&&Wp?null:e;default:return null}}function Fy(e,t){if(bl)return e==="compositionend"||!bu&&R0(e,t)?(e=D0(),vo=pu=Un=null,bl=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return T0&&t.locale!=="ko"?null:t.data;default:return null}}var My={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function em(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!My[e.type]:t==="textarea"?!0:!1}function O0(e,t,n,a){ml?Bl?Bl.push(a):Bl=[a]:ml=a,t=ns(t,"onChange"),0<t.length&&(n=new us("onChange","change",null,n,a),e.push({event:n,listeners:t}))}var zi=null,$i=null;function qy(e){Lb(e,0)}function ps(e){var t=Bi(e);if(A0(t))return e}function tm(e,t){if(e==="change")return t}var G0=!1;if(vn){if(vn){if(Ei="oninput"in document,!Ei)wo=document.createElement("div"),wo.setAttribute("oninput","return;"),Ei=typeof wo.oninput==="function";Li=Ei}else Li=!1;G0=Li&&(!document.documentMode||9<document.documentMode)}var Li,Ei,wo;function nm(){zi&&(zi.detachEvent("onpropertychange",F0),$i=zi=null)}function F0(e){if(e.propertyName==="value"&&ps($i)){var t=[];O0(t,$i,e,fu(e)),N0(qy,t)}}function _y(e,t,n){e==="focusin"?(nm(),zi=t,$i=n,zi.attachEvent("onpropertychange",F0)):e==="focusout"&&nm()}function Iy(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return ps($i)}function Hy(e,t){if(e==="click")return ps(t)}function Vy(e,t){if(e==="input"||e==="change")return ps(t)}function Py(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var mt=typeof Object.is==="function"?Object.is:Py;function Zi(e,t){if(mt(e,t))return!0;if(typeof e!=="object"||e===null||typeof t!=="object"||t===null)return!1;var n=Object.keys(e),a=Object.keys(t);if(n.length!==a.length)return!1;for(a=0;a<n.length;a++){var l=n[a];if(!hd.call(t,l)||!mt(e[l],t[l]))return!1}return!0}function am(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function lm(e,t){var n=am(e);e=0;for(var a;n;){if(n.nodeType===3){if(a=e+n.textContent.length,e<=t&&a>=t)return{node:n,offset:t-e};e=a}e:{for(;n;){if(n.nextSibling){n=n.nextSibling;break e}n=n.parentNode}n=void 0}n=am(n)}}function M0(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?M0(e,t.parentNode):("contains"in e)?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function q0(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var t=qo(e.document);t instanceof e.HTMLIFrameElement;){try{var n=typeof t.contentWindow.location.href==="string"}catch(a){n=!1}if(n)e=t.contentWindow;else break;t=qo(e.document)}return t}function hu(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}var Uy=vn&&"documentMode"in document&&11>=document.documentMode,hl=null,kd=null,Oi=null,Ad=!1;function im(e,t,n){var a=n.window===n?n.document:n.nodeType===9?n:n.ownerDocument;Ad||hl==null||hl!==qo(a)||(a=hl,("selectionStart"in a)&&hu(a)?a={start:a.selectionStart,end:a.selectionEnd}:(a=(a.ownerDocument&&a.ownerDocument.defaultView||window).getSelection(),a={anchorNode:a.anchorNode,anchorOffset:a.anchorOffset,focusNode:a.focusNode,focusOffset:a.focusOffset}),Oi&&Zi(Oi,a)||(Oi=a,a=ns(kd,"onSelect"),0<a.length&&(t=new us("onSelect","select",null,t,n),e.push({event:t,listeners:a}),t.target=hl)))}function ha(e,t){var n={};return n[e.toLowerCase()]=t.toLowerCase(),n["Webkit"+e]="webkit"+t,n["Moz"+e]="moz"+t,n}var gl={animationend:ha("Animation","AnimationEnd"),animationiteration:ha("Animation","AnimationIteration"),animationstart:ha("Animation","AnimationStart"),transitionrun:ha("Transition","TransitionRun"),transitionstart:ha("Transition","TransitionStart"),transitioncancel:ha("Transition","TransitionCancel"),transitionend:ha("Transition","TransitionEnd")},Ic={},_0={};vn&&(_0=document.createElement("div").style,("AnimationEvent"in window)||(delete gl.animationend.animation,delete gl.animationiteration.animation,delete gl.animationstart.animation),("TransitionEvent"in window)||delete gl.transitionend.transition);function Fa(e){if(Ic[e])return Ic[e];if(!gl[e])return e;var t=gl[e],n;for(n in t)if(t.hasOwnProperty(n)&&n in _0)return Ic[e]=t[n];return e}var I0=Fa("animationend"),H0=Fa("animationiteration"),V0=Fa("animationstart"),jy=Fa("transitionrun"),Qy=Fa("transitionstart"),$y=Fa("transitioncancel"),P0=Fa("transitionend"),U0=new Map,Bd="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");Bd.push("scrollEnd");function It(e,t){U0.set(e,t),Oa(t,[e])}var _o=typeof reportError==="function"?reportError:function(e){if(typeof window==="object"&&typeof window.ErrorEvent==="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e==="object"&&e!==null&&typeof e.message==="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process==="object"&&typeof process.emit==="function"){process.emit("uncaughtException",e);return}console.error(e)},wt=[],yl=0,gu=0;function ms(){for(var e=yl,t=gu=yl=0;t<e;){var n=wt[t];wt[t++]=null;var a=wt[t];wt[t++]=null;var l=wt[t];wt[t++]=null;var i=wt[t];if(wt[t++]=null,a!==null&&l!==null){var r=a.pending;r===null?l.next=l:(l.next=r.next,r.next=l),a.pending=l}i!==0&&j0(n,l,i)}}function bs(e,t,n,a){wt[yl++]=e,wt[yl++]=t,wt[yl++]=n,wt[yl++]=a,gu|=a,e.lanes|=a,e=e.alternate,e!==null&&(e.lanes|=a)}function yu(e,t,n,a){return bs(e,t,n,a),Io(e)}function Ma(e,t){return bs(e,null,null,t),Io(e)}function j0(e,t,n){e.lanes|=n;var a=e.alternate;a!==null&&(a.lanes|=n);for(var l=!1,i=e.return;i!==null;)i.childLanes|=n,a=i.alternate,a!==null&&(a.childLanes|=n),i.tag===22&&(e=i.stateNode,e===null||e._visibility&1||(l=!0)),e=i,i=i.return;return e.tag===3?(i=e.stateNode,l&&t!==null&&(l=31-pt(n),e=i.hiddenUpdates,a=e[l],a===null?e[l]=[t]:a.push(t),t.lane=n|536870912),i):null}function Io(e){if(50<Pi)throw Pi=0,Qd=null,Error(k(185));for(var t=e.return;t!==null;)e=t,t=e.return;return e.tag===3?e.stateNode:null}var xl={};function Zy(e,t,n,a){this.tag=e,this.key=n,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=a,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function ct(e,t,n,a){return new Zy(e,t,n,a)}function xu(e){return e=e.prototype,!(!e||!e.isReactComponent)}function gn(e,t){var n=e.alternate;return n===null?(n=ct(e.tag,t,e.key,e.mode),n.elementType=e.elementType,n.type=e.type,n.stateNode=e.stateNode,n.alternate=e,e.alternate=n):(n.pendingProps=t,n.type=e.type,n.flags=0,n.subtreeFlags=0,n.deletions=null),n.flags=e.flags&65011712,n.childLanes=e.childLanes,n.lanes=e.lanes,n.child=e.child,n.memoizedProps=e.memoizedProps,n.memoizedState=e.memoizedState,n.updateQueue=e.updateQueue,t=e.dependencies,n.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},n.sibling=e.sibling,n.index=e.index,n.ref=e.ref,n.refCleanup=e.refCleanup,n}function Q0(e,t){e.flags&=65011714;var n=e.alternate;return n===null?(e.childLanes=0,e.lanes=t,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=n.childLanes,e.lanes=n.lanes,e.child=n.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=n.memoizedProps,e.memoizedState=n.memoizedState,e.updateQueue=n.updateQueue,e.type=n.type,t=n.dependencies,e.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext}),e}function ko(e,t,n,a,l,i){var r=0;if(a=e,typeof e==="function")xu(e)&&(r=1);else if(typeof e==="string")r=e2(e,n,Xt.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(e){case fd:return e=ct(31,n,t,l),e.elementType=fd,e.lanes=i,e;case ul:return ka(n.children,l,i,t);case d0:r=8,l|=24;break;case cd:return e=ct(12,n,t,l|2),e.elementType=cd,e.lanes=i,e;case dd:return e=ct(13,n,t,l),e.elementType=dd,e.lanes=i,e;case ud:return e=ct(19,n,t,l),e.elementType=ud,e.lanes=i,e;default:if(typeof e==="object"&&e!==null)switch(e.$$typeof){case mn:r=10;break e;case u0:r=9;break e;case ru:r=11;break e;case ou:r=14;break e;case Mn:r=16,a=null;break e}r=29,n=Error(k(130,e===null?"null":typeof e,"")),a=null}return t=ct(r,n,t,l),t.elementType=e,t.type=a,t.lanes=i,t}function ka(e,t,n,a){return e=ct(7,e,a,t),e.lanes=n,e}function Hc(e,t,n){return e=ct(6,e,null,t),e.lanes=n,e}function $0(e){var t=ct(18,null,null,0);return t.stateNode=e,t}function Vc(e,t,n){return t=ct(4,e.children!==null?e.children:[],e.key,t),t.lanes=n,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}var rm=new WeakMap;function Et(e,t){if(typeof e==="object"&&e!==null){var n=rm.get(e);if(n!==void 0)return n;return t={value:e,source:t,stack:Hp(t)},rm.set(e,t),t}return{value:e,source:t,stack:Hp(t)}}var vl=[],Sl=0,Ho=null,Yi=0,At=[],Bt=0,ta=null,$t=1,Zt="";function fn(e,t){vl[Sl++]=Yi,vl[Sl++]=Ho,Ho=e,Yi=t}function Z0(e,t,n){At[Bt++]=$t,At[Bt++]=Zt,At[Bt++]=ta,ta=e;var a=$t;e=Zt;var l=32-pt(a)-1;a&=~(1<<l),n+=1;var i=32-pt(t)+l;if(30<i){var r=l-l%5;i=(a&(1<<r)-1).toString(32),a>>=r,l-=r,$t=1<<32-pt(t)+l|n<<l|a,Zt=i+e}else $t=1<<i|n<<l|a,Zt=e}function vu(e){e.return!==null&&(fn(e,1),Z0(e,1,0))}function Su(e){for(;e===Ho;)Ho=vl[--Sl],vl[Sl]=null,Yi=vl[--Sl],vl[Sl]=null;for(;e===ta;)ta=At[--Bt],At[Bt]=null,Zt=At[--Bt],At[Bt]=null,$t=At[--Bt],At[Bt]=null}function Y0(e,t){At[Bt++]=$t,At[Bt++]=Zt,At[Bt++]=ta,$t=t.id,Zt=t.overflow,ta=e}var _e=null,pe=null,K=!1,Yn=null,Ct=!1,Ld=Error(k(519));function na(e){var t=Error(k(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Xi(Et(t,e)),Ld}function om(e){var{stateNode:t,type:n,memoizedProps:a}=e;switch(t[qe]=e,t[tt]=a,n){case"dialog":Z("cancel",t),Z("close",t);break;case"iframe":case"object":case"embed":Z("load",t);break;case"video":case"audio":for(n=0;n<er.length;n++)Z(er[n],t);break;case"source":Z("error",t);break;case"img":case"image":case"link":Z("error",t),Z("load",t);break;case"details":Z("toggle",t);break;case"input":Z("invalid",t),B0(t,a.value,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name,!0);break;case"select":Z("invalid",t);break;case"textarea":Z("invalid",t),E0(t,a.value,a.defaultValue,a.children)}n=a.children,typeof n!=="string"&&typeof n!=="number"&&typeof n!=="bigint"||t.textContent===""+n||a.suppressHydrationWarning===!0||Nb(t.textContent,n)?(a.popover!=null&&(Z("beforetoggle",t),Z("toggle",t)),a.onScroll!=null&&Z("scroll",t),a.onScrollEnd!=null&&Z("scrollend",t),a.onClick!=null&&(t.onclick=bn),t=!0):t=!1,t||na(e,!0)}function sm(e){for(_e=e.return;_e;)switch(_e.tag){case 5:case 31:case 13:Ct=!1;return;case 27:case 3:Ct=!0;return;default:_e=_e.return}}function rl(e){if(e!==_e)return!1;if(!K)return sm(e),K=!0,!1;var t=e.tag,n;if(n=t!==3&&t!==27){if(n=t===5)n=e.type,n=!(n!=="form"&&n!=="button")||Wd(e.type,e.memoizedProps);n=!n}if(n&&pe&&na(e),sm(e),t===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(317));pe=Zm(e)}else if(t===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(317));pe=Zm(e)}else t===27?(t=pe,ra(e.type)?(e=au,au=null,pe=e):pe=t):pe=_e?Tt(e.stateNode.nextSibling):null;return!0}function Na(){pe=_e=null,K=!1}function Pc(){var e=Yn;return e!==null&&(We===null?We=e:We.push.apply(We,e),Yn=null),e}function Xi(e){Yn===null?Yn=[e]:Yn.push(e)}var Ed=Jt(null),qa=null,hn=null;function _n(e,t,n){ue(Ed,t._currentValue),t._currentValue=n}function yn(e){e._currentValue=Ed.current,ze(Ed)}function Cd(e,t,n){for(;e!==null;){var a=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,a!==null&&(a.childLanes|=t)):a!==null&&(a.childLanes&t)!==t&&(a.childLanes|=t),e===n)break;e=e.return}}function Nd(e,t,n,a){var l=e.child;l!==null&&(l.return=e);for(;l!==null;){var i=l.dependencies;if(i!==null){var r=l.child;i=i.firstContext;e:for(;i!==null;){var s=i;i=l;for(var c=0;c<t.length;c++)if(s.context===t[c]){i.lanes|=n,s=i.alternate,s!==null&&(s.lanes|=n),Cd(i.return,n,e),a||(r=null);break e}i=s.next}}else if(l.tag===18){if(r=l.return,r===null)throw Error(k(341));r.lanes|=n,i=r.alternate,i!==null&&(i.lanes|=n),Cd(r,n,e),r=null}else r=l.child;if(r!==null)r.return=l;else for(r=l;r!==null;){if(r===e){r=null;break}if(l=r.sibling,l!==null){l.return=r.return,r=l;break}r=r.return}l=r}}function Vl(e,t,n,a){e=null;for(var l=t,i=!1;l!==null;){if(!i){if((l.flags&524288)!==0)i=!0;else if((l.flags&262144)!==0)break}if(l.tag===10){var r=l.alternate;if(r===null)throw Error(k(387));if(r=r.memoizedProps,r!==null){var s=l.type;mt(l.pendingProps.value,r.value)||(e!==null?e.push(s):e=[s])}}else if(l===Oo.current){if(r=l.alternate,r===null)throw Error(k(387));r.memoizedState.memoizedState!==l.memoizedState.memoizedState&&(e!==null?e.push(nr):e=[nr])}l=l.return}e!==null&&Nd(t,e,n,a),t.flags|=262144}function Vo(e){for(e=e.firstContext;e!==null;){if(!mt(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function Da(e){qa=e,hn=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function Ie(e){return X0(qa,e)}function co(e,t){return qa===null&&Da(e),X0(e,t)}function X0(e,t){var n=t._currentValue;if(t={context:t,memoizedValue:n,next:null},hn===null){if(e===null)throw Error(k(308));hn=t,e.dependencies={lanes:0,firstContext:t},e.flags|=524288}else hn=hn.next=t;return n}var Yy=typeof AbortController<"u"?AbortController:function(){var e=[],t=this.signal={aborted:!1,addEventListener:function(n,a){e.push(a)}};this.abort=function(){t.aborted=!0,e.forEach(function(n){return n()})}},Xy=ba,Jy=ma,Le={$$typeof:mn,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function wu(){return{controller:new Yy,data:new Map,refCount:0}}function ur(e){e.refCount--,e.refCount===0&&Xy(Jy,function(){e.controller.abort()})}var Gi=null,Dd=0,zl=0,Ll=null;function Ky(e,t){if(Gi===null){var n=Gi=[];Dd=0,zl=$u(),Ll={status:"pending",value:void 0,then:function(a){n.push(a)}}}return Dd++,t.then(cm,cm),t}function cm(){if(--Dd===0&&Gi!==null){Ll!==null&&(Ll.status="fulfilled");var e=Gi;Gi=null,zl=0,Ll=null;for(var t=0;t<e.length;t++)(0,e[t])()}}function Wy(e,t){var n=[],a={status:"pending",value:null,reason:null,then:function(l){n.push(l)}};return e.then(function(){a.status="fulfilled",a.value=t;for(var l=0;l<n.length;l++)(0,n[l])(t)},function(l){a.status="rejected",a.reason=l;for(l=0;l<n.length;l++)(0,n[l])(void 0)}),a}var dm=H.S;H.S=function(e,t){ob=ut(),typeof t==="object"&&t!==null&&typeof t.then==="function"&&Ky(e,t),dm!==null&&dm(e,t)};var Aa=Jt(null);function ku(){var e=Aa.current;return e!==null?e:de.pooledCache}function Ao(e,t){t===null?ue(Aa,Aa.current):ue(Aa,t.pool)}function J0(){var e=ku();return e===null?null:{parent:Le._currentValue,pool:e}}var Pl=Error(k(460)),Au=Error(k(474)),hs=Error(k(542)),Po={then:function(){}};function um(e){return e=e.status,e==="fulfilled"||e==="rejected"}function K0(e,t,n){switch(n=e[n],n===void 0?e.push(t):n!==t&&(t.then(bn,bn),t=n),t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,pm(e),e;default:if(typeof t.status==="string")t.then(bn,bn);else{if(e=de,e!==null&&100<e.shellSuspendCounter)throw Error(k(482));e=t,e.status="pending",e.then(function(a){if(t.status==="pending"){var l=t;l.status="fulfilled",l.value=a}},function(a){if(t.status==="pending"){var l=t;l.status="rejected",l.reason=a}})}switch(t.status){case"fulfilled":return t.value;case"rejected":throw e=t.reason,pm(e),e}throw Ba=t,Pl}}function va(e){try{var t=e._init;return t(e._payload)}catch(n){if(n!==null&&typeof n==="object"&&typeof n.then==="function")throw Ba=n,Pl;throw n}}var Ba=null;function fm(){if(Ba===null)throw Error(k(459));var e=Ba;return Ba=null,e}function pm(e){if(e===Pl||e===hs)throw Error(k(483))}var El=null,Ji=0;function uo(e){var t=Ji;return Ji+=1,El===null&&(El=[]),K0(El,e,t)}function xi(e,t){t=t.props.ref,e.ref=t!==void 0?t:null}function fo(e,t){if(t.$$typeof===_g)throw Error(k(525));throw e=Object.prototype.toString.call(t),Error(k(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function W0(e){function t(m,p){if(e){var g=m.deletions;g===null?(m.deletions=[p],m.flags|=16):g.push(p)}}function n(m,p){if(!e)return null;for(;p!==null;)t(m,p),p=p.sibling;return null}function a(m){for(var p=new Map;m!==null;)m.key!==null?p.set(m.key,m):p.set(m.index,m),m=m.sibling;return p}function l(m,p){return m=gn(m,p),m.index=0,m.sibling=null,m}function i(m,p,g){if(m.index=g,!e)return m.flags|=1048576,p;if(g=m.alternate,g!==null)return g=g.index,g<p?(m.flags|=67108866,p):g;return m.flags|=67108866,p}function r(m){return e&&m.alternate===null&&(m.flags|=67108866),m}function s(m,p,g,S){if(p===null||p.tag!==6)return p=Hc(g,m.mode,S),p.return=m,p;return p=l(p,g),p.return=m,p}function c(m,p,g,S){var z=g.type;if(z===ul)return y(m,p,g.props.children,S,g.key);if(p!==null&&(p.elementType===z||typeof z==="object"&&z!==null&&z.$$typeof===Mn&&va(z)===p.type))return p=l(p,g.props),xi(p,g),p.return=m,p;return p=ko(g.type,g.key,g.props,null,m.mode,S),xi(p,g),p.return=m,p}function f(m,p,g,S){if(p===null||p.tag!==4||p.stateNode.containerInfo!==g.containerInfo||p.stateNode.implementation!==g.implementation)return p=Vc(g,m.mode,S),p.return=m,p;return p=l(p,g.children||[]),p.return=m,p}function y(m,p,g,S,z){if(p===null||p.tag!==7)return p=ka(g,m.mode,S,z),p.return=m,p;return p=l(p,g),p.return=m,p}function x(m,p,g){if(typeof p==="string"&&p!==""||typeof p==="number"||typeof p==="bigint")return p=Hc(""+p,m.mode,g),p.return=m,p;if(typeof p==="object"&&p!==null){switch(p.$$typeof){case ao:return g=ko(p.type,p.key,p.props,null,m.mode,g),xi(g,p),g.return=m,g;case ki:return p=Vc(p,m.mode,g),p.return=m,p;case Mn:return p=va(p),x(m,p,g)}if(Ai(p)||gi(p))return p=ka(p,m.mode,g,null),p.return=m,p;if(typeof p.then==="function")return x(m,uo(p),g);if(p.$$typeof===mn)return x(m,co(m,p),g);fo(m,p)}return null}function b(m,p,g,S){var z=p!==null?p.key:null;if(typeof g==="string"&&g!==""||typeof g==="number"||typeof g==="bigint")return z!==null?null:s(m,p,""+g,S);if(typeof g==="object"&&g!==null){switch(g.$$typeof){case ao:return g.key===z?c(m,p,g,S):null;case ki:return g.key===z?f(m,p,g,S):null;case Mn:return g=va(g),b(m,p,g,S)}if(Ai(g)||gi(g))return z!==null?null:y(m,p,g,S,null);if(typeof g.then==="function")return b(m,p,uo(g),S);if(g.$$typeof===mn)return b(m,p,co(m,g),S);fo(m,g)}return null}function h(m,p,g,S,z){if(typeof S==="string"&&S!==""||typeof S==="number"||typeof S==="bigint")return m=m.get(g)||null,s(p,m,""+S,z);if(typeof S==="object"&&S!==null){switch(S.$$typeof){case ao:return m=m.get(S.key===null?g:S.key)||null,c(p,m,S,z);case ki:return m=m.get(S.key===null?g:S.key)||null,f(p,m,S,z);case Mn:return S=va(S),h(m,p,g,S,z)}if(Ai(S)||gi(S))return m=m.get(g)||null,y(p,m,S,z,null);if(typeof S.then==="function")return h(m,p,g,uo(S),z);if(S.$$typeof===mn)return h(m,p,g,co(p,S),z);fo(p,S)}return null}function C(m,p,g,S){for(var z=null,W=null,O=p,V=p=0,P=null;O!==null&&V<g.length;V++){O.index>V?(P=O,O=null):P=O.sibling;var Q=b(m,O,g[V],S);if(Q===null){O===null&&(O=P);break}e&&O&&Q.alternate===null&&t(m,O),p=i(Q,p,V),W===null?z=Q:W.sibling=Q,W=Q,O=P}if(V===g.length)return n(m,O),K&&fn(m,V),z;if(O===null){for(;V<g.length;V++)O=x(m,g[V],S),O!==null&&(p=i(O,p,V),W===null?z=O:W.sibling=O,W=O);return K&&fn(m,V),z}for(O=a(O);V<g.length;V++)P=h(O,m,V,g[V],S),P!==null&&(e&&P.alternate!==null&&O.delete(P.key===null?V:P.key),p=i(P,p,V),W===null?z=P:W.sibling=P,W=P);return e&&O.forEach(function(ee){return t(m,ee)}),K&&fn(m,V),z}function L(m,p,g,S){if(g==null)throw Error(k(151));for(var z=null,W=null,O=p,V=p=0,P=null,Q=g.next();O!==null&&!Q.done;V++,Q=g.next()){O.index>V?(P=O,O=null):P=O.sibling;var ee=b(m,O,Q.value,S);if(ee===null){O===null&&(O=P);break}e&&O&&ee.alternate===null&&t(m,O),p=i(ee,p,V),W===null?z=ee:W.sibling=ee,W=ee,O=P}if(Q.done)return n(m,O),K&&fn(m,V),z;if(O===null){for(;!Q.done;V++,Q=g.next())Q=x(m,Q.value,S),Q!==null&&(p=i(Q,p,V),W===null?z=Q:W.sibling=Q,W=Q);return K&&fn(m,V),z}for(O=a(O);!Q.done;V++,Q=g.next())Q=h(O,m,V,Q.value,S),Q!==null&&(e&&Q.alternate!==null&&O.delete(Q.key===null?V:Q.key),p=i(Q,p,V),W===null?z=Q:W.sibling=Q,W=Q);return e&&O.forEach(function(Ht){return t(m,Ht)}),K&&fn(m,V),z}function N(m,p,g,S){if(typeof g==="object"&&g!==null&&g.type===ul&&g.key===null&&(g=g.props.children),typeof g==="object"&&g!==null){switch(g.$$typeof){case ao:e:{for(var z=g.key;p!==null;){if(p.key===z){if(z=g.type,z===ul){if(p.tag===7){n(m,p.sibling),S=l(p,g.props.children),S.return=m,m=S;break e}}else if(p.elementType===z||typeof z==="object"&&z!==null&&z.$$typeof===Mn&&va(z)===p.type){n(m,p.sibling),S=l(p,g.props),xi(S,g),S.return=m,m=S;break e}n(m,p);break}else t(m,p);p=p.sibling}g.type===ul?(S=ka(g.props.children,m.mode,S,g.key),S.return=m,m=S):(S=ko(g.type,g.key,g.props,null,m.mode,S),xi(S,g),S.return=m,m=S)}return r(m);case ki:e:{for(z=g.key;p!==null;){if(p.key===z)if(p.tag===4&&p.stateNode.containerInfo===g.containerInfo&&p.stateNode.implementation===g.implementation){n(m,p.sibling),S=l(p,g.children||[]),S.return=m,m=S;break e}else{n(m,p);break}else t(m,p);p=p.sibling}S=Vc(g,m.mode,S),S.return=m,m=S}return r(m);case Mn:return g=va(g),N(m,p,g,S)}if(Ai(g))return C(m,p,g,S);if(gi(g)){if(z=gi(g),typeof z!=="function")throw Error(k(150));return g=z.call(g),L(m,p,g,S)}if(typeof g.then==="function")return N(m,p,uo(g),S);if(g.$$typeof===mn)return N(m,p,co(m,g),S);fo(m,g)}return typeof g==="string"&&g!==""||typeof g==="number"||typeof g==="bigint"?(g=""+g,p!==null&&p.tag===6?(n(m,p.sibling),S=l(p,g),S.return=m,m=S):(n(m,p),S=Hc(g,m.mode,S),S.return=m,m=S),r(m)):n(m,p)}return function(m,p,g,S){try{Ji=0;var z=N(m,p,g,S);return El=null,z}catch(O){if(O===Pl||O===hs)throw O;var W=ct(29,O,null,m.mode);return W.lanes=S,W.return=m,W}finally{}}}var Ta=W0(!0),e1=W0(!1),qn=!1;function Bu(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Td(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function La(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Ea(e,t,n){var a=e.updateQueue;if(a===null)return null;if(a=a.shared,(ne&2)!==0){var l=a.pending;return l===null?t.next=t:(t.next=l.next,l.next=t),a.pending=t,t=Io(e),j0(e,null,n),t}return bs(e,a,t,n),Io(e)}function Fi(e,t,n){if(t=t.updateQueue,t!==null&&(t=t.shared,(n&4194048)!==0)){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,g0(e,n)}}function Uc(e,t){var n=e.updateQueue,a=e.alternate;if(a!==null&&(a=a.updateQueue,n===a)){var l=null,i=null;if(n=n.firstBaseUpdate,n!==null){do{var r={lane:n.lane,tag:n.tag,payload:n.payload,callback:null,next:null};i===null?l=i=r:i=i.next=r,n=n.next}while(n!==null);i===null?l=i=t:i=i.next=t}else l=i=t;n={baseState:a.baseState,firstBaseUpdate:l,lastBaseUpdate:i,shared:a.shared,callbacks:a.callbacks},e.updateQueue=n;return}e=n.lastBaseUpdate,e===null?n.firstBaseUpdate=t:e.next=t,n.lastBaseUpdate=t}var Rd=!1;function Mi(){if(Rd){var e=Ll;if(e!==null)throw e}}function qi(e,t,n,a){Rd=!1;var l=e.updateQueue;qn=!1;var{firstBaseUpdate:i,lastBaseUpdate:r}=l,s=l.shared.pending;if(s!==null){l.shared.pending=null;var c=s,f=c.next;c.next=null,r===null?i=f:r.next=f,r=c;var y=e.alternate;y!==null&&(y=y.updateQueue,s=y.lastBaseUpdate,s!==r&&(s===null?y.firstBaseUpdate=f:s.next=f,y.lastBaseUpdate=c))}if(i!==null){var x=l.baseState;r=0,y=f=c=null,s=i;do{var b=s.lane&-536870913,h=b!==s.lane;if(h?(X&b)===b:(a&b)===b){b!==0&&b===zl&&(Rd=!0),y!==null&&(y=y.next={lane:0,tag:s.tag,payload:s.payload,callback:null,next:null});e:{var C=e,L=s;b=t;var N=n;switch(L.tag){case 1:if(C=L.payload,typeof C==="function"){x=C.call(N,x,b);break e}x=C;break e;case 3:C.flags=C.flags&-65537|128;case 0:if(C=L.payload,b=typeof C==="function"?C.call(N,x,b):C,b===null||b===void 0)break e;x=me({},x,b);break e;case 2:qn=!0}}b=s.callback,b!==null&&(e.flags|=64,h&&(e.flags|=8192),h=l.callbacks,h===null?l.callbacks=[b]:h.push(b))}else h={lane:b,tag:s.tag,payload:s.payload,callback:s.callback,next:null},y===null?(f=y=h,c=x):y=y.next=h,r|=b;if(s=s.next,s===null)if(s=l.shared.pending,s===null)break;else h=s,s=h.next,h.next=null,l.lastBaseUpdate=h,l.shared.pending=null}while(1);y===null&&(c=x),l.baseState=c,l.firstBaseUpdate=f,l.lastBaseUpdate=y,i===null&&(l.shared.lanes=0),la|=r,e.lanes=r,e.memoizedState=x}}function t1(e,t){if(typeof e!=="function")throw Error(k(191,e));e.call(t)}function n1(e,t){var n=e.callbacks;if(n!==null)for(e.callbacks=null,e=0;e<n.length;e++)t1(n[e],t)}var Ol=Jt(null),Uo=Jt(0);function mm(e,t){e=An,ue(Uo,e),ue(Ol,t),An=e|t.baseLanes}function zd(){ue(Uo,An),ue(Ol,Ol.current)}function Lu(){An=Uo.current,ze(Ol),ze(Uo)}var bt=Jt(null),Nt=null;function In(e){var t=e.alternate;ue(Se,Se.current&1),ue(bt,e),Nt===null&&(t===null||Ol.current!==null?Nt=e:t.memoizedState!==null&&(Nt=e))}function Od(e){ue(Se,Se.current),ue(bt,e),Nt===null&&(Nt=e)}function a1(e){e.tag===22?(ue(Se,Se.current),ue(bt,e),Nt===null&&(Nt=e)):Hn(e)}function Hn(){ue(Se,Se.current),ue(bt,bt.current)}function st(e){ze(bt),Nt===e&&(Nt=null),ze(Se)}var Se=Jt(0);function jo(e){for(var t=e;t!==null;){if(t.tag===13){var n=t.memoizedState;if(n!==null&&(n=n.dehydrated,n===null||tu(n)||nu(n)))return t}else if(t.tag===19&&(t.memoizedProps.revealOrder==="forwards"||t.memoizedProps.revealOrder==="backwards"||t.memoizedProps.revealOrder==="unstable_legacy-backwards"||t.memoizedProps.revealOrder==="together")){if((t.flags&128)!==0)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Sn=0,j=null,ce=null,Ae=null,Qo=!1,Cl=!1,Ra=!1,$o=0,Ki=0,Nl=null,ex=0;function xe(){throw Error(k(321))}function Eu(e,t){if(t===null)return!1;for(var n=0;n<t.length&&n<e.length;n++)if(!mt(e[n],t[n]))return!1;return!0}function Cu(e,t,n,a,l,i){return Sn=i,j=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,H.H=e===null||e.memoizedState===null?O1:_u,Ra=!1,i=n(a,l),Ra=!1,Cl&&(i=i1(t,n,a,l)),l1(e),i}function l1(e){H.H=Wi;var t=ce!==null&&ce.next!==null;if(Sn=0,Ae=ce=j=null,Qo=!1,Ki=0,Nl=null,t)throw Error(k(300));e===null||Ee||(e=e.dependencies,e!==null&&Vo(e)&&(Ee=!0))}function i1(e,t,n,a){j=e;var l=0;do{if(Cl&&(Nl=null),Ki=0,Cl=!1,25<=l)throw Error(k(301));if(l+=1,Ae=ce=null,e.updateQueue!=null){var i=e.updateQueue;i.lastEffect=null,i.events=null,i.stores=null,i.memoCache!=null&&(i.memoCache.index=0)}H.H=G1,i=t(n,a)}while(Cl);return i}function tx(){var e=H.H,t=e.useState()[0];return t=typeof t.then==="function"?fr(t):t,e=e.useState()[0],(ce!==null?ce.memoizedState:null)!==e&&(j.flags|=1024),t}function Nu(){var e=$o!==0;return $o=0,e}function Du(e,t,n){t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~n}function Tu(e){if(Qo){for(e=e.memoizedState;e!==null;){var t=e.queue;t!==null&&(t.pending=null),e=e.next}Qo=!1}Sn=0,Ae=ce=j=null,Cl=!1,Ki=$o=0,Nl=null}function Qe(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return Ae===null?j.memoizedState=Ae=e:Ae=Ae.next=e,Ae}function we(){if(ce===null){var e=j.alternate;e=e!==null?e.memoizedState:null}else e=ce.next;var t=Ae===null?j.memoizedState:Ae.next;if(t!==null)Ae=t,ce=e;else{if(e===null){if(j.alternate===null)throw Error(k(467));throw Error(k(310))}ce=e,e={memoizedState:ce.memoizedState,baseState:ce.baseState,baseQueue:ce.baseQueue,queue:ce.queue,next:null},Ae===null?j.memoizedState=Ae=e:Ae=Ae.next=e}return Ae}function gs(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function fr(e){var t=Ki;return Ki+=1,Nl===null&&(Nl=[]),e=K0(Nl,e,t),t=j,(Ae===null?t.memoizedState:Ae.next)===null&&(t=t.alternate,H.H=t===null||t.memoizedState===null?O1:_u),e}function ys(e){if(e!==null&&typeof e==="object"){if(typeof e.then==="function")return fr(e);if(e.$$typeof===mn)return Ie(e)}throw Error(k(438,String(e)))}function Ru(e){var t=null,n=j.updateQueue;if(n!==null&&(t=n.memoCache),t==null){var a=j.alternate;a!==null&&(a=a.updateQueue,a!==null&&(a=a.memoCache,a!=null&&(t={data:a.data.map(function(l){return l.slice()}),index:0})))}if(t==null&&(t={data:[],index:0}),n===null&&(n=gs(),j.updateQueue=n),n.memoCache=t,n=t.data[t.index],n===void 0)for(n=t.data[t.index]=Array(e),a=0;a<e;a++)n[a]=Ig;return t.index++,n}function wn(e,t){return typeof t==="function"?t(e):t}function Bo(e){var t=we();return zu(t,ce,e)}function zu(e,t,n){var a=e.queue;if(a===null)throw Error(k(311));a.lastRenderedReducer=n;var l=e.baseQueue,i=a.pending;if(i!==null){if(l!==null){var r=l.next;l.next=i.next,i.next=r}t.baseQueue=l=i,a.pending=null}if(i=e.baseState,l===null)e.memoizedState=i;else{t=l.next;var s=r=null,c=null,f=t,y=!1;do{var x=f.lane&-536870913;if(x!==f.lane?(X&x)===x:(Sn&x)===x){var b=f.revertLane;if(b===0)c!==null&&(c=c.next={lane:0,revertLane:0,gesture:null,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null}),x===zl&&(y=!0);else if((Sn&b)===b){f=f.next,b===zl&&(y=!0);continue}else x={lane:0,revertLane:f.revertLane,gesture:null,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null},c===null?(s=c=x,r=i):c=c.next=x,j.lanes|=b,la|=b;x=f.action,Ra&&n(i,x),i=f.hasEagerState?f.eagerState:n(i,x)}else b={lane:x,revertLane:f.revertLane,gesture:f.gesture,action:f.action,hasEagerState:f.hasEagerState,eagerState:f.eagerState,next:null},c===null?(s=c=b,r=i):c=c.next=b,j.lanes|=x,la|=x;f=f.next}while(f!==null&&f!==t);if(c===null?r=i:c.next=s,!mt(i,e.memoizedState)&&(Ee=!0,y&&(n=Ll,n!==null)))throw n;e.memoizedState=i,e.baseState=r,e.baseQueue=c,a.lastRenderedState=i}return l===null&&(a.lanes=0),[e.memoizedState,a.dispatch]}function jc(e){var t=we(),n=t.queue;if(n===null)throw Error(k(311));n.lastRenderedReducer=e;var{dispatch:a,pending:l}=n,i=t.memoizedState;if(l!==null){n.pending=null;var r=l=l.next;do i=e(i,r.action),r=r.next;while(r!==l);mt(i,t.memoizedState)||(Ee=!0),t.memoizedState=i,t.baseQueue===null&&(t.baseState=i),n.lastRenderedState=i}return[i,a]}function r1(e,t,n){var a=j,l=we(),i=K;if(i){if(n===void 0)throw Error(k(407));n=n()}else n=t();var r=!mt((ce||l).memoizedState,n);if(r&&(l.memoizedState=n,Ee=!0),l=l.queue,Ou(c1.bind(null,a,l,e),[e]),l.getSnapshot!==t||r||Ae!==null&&Ae.memoizedState.tag&1){if(a.flags|=2048,Gl(9,{destroy:void 0},s1.bind(null,a,l,n,t),null),de===null)throw Error(k(349));i||(Sn&127)!==0||o1(a,t,n)}return n}function o1(e,t,n){e.flags|=16384,e={getSnapshot:t,value:n},t=j.updateQueue,t===null?(t=gs(),j.updateQueue=t,t.stores=[e]):(n=t.stores,n===null?t.stores=[e]:n.push(e))}function s1(e,t,n,a){t.value=n,t.getSnapshot=a,d1(t)&&u1(e)}function c1(e,t,n){return n(function(){d1(t)&&u1(e)})}function d1(e){var t=e.getSnapshot;e=e.value;try{var n=t();return!mt(e,n)}catch(a){return!0}}function u1(e){var t=Ma(e,2);t!==null&&et(t,e,2)}function Gd(e){var t=Qe();if(typeof e==="function"){var n=e;if(e=n(),Ra){Pn(!0);try{n()}finally{Pn(!1)}}}return t.memoizedState=t.baseState=e,t.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:wn,lastRenderedState:e},t}function f1(e,t,n,a){return e.baseState=n,zu(e,ce,typeof a==="function"?a:wn)}function nx(e,t,n,a,l){if(vs(e))throw Error(k(485));if(e=t.action,e!==null){var i={payload:l,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(r){i.listeners.push(r)}};H.T!==null?n(!0):i.isTransition=!1,a(i),n=t.pending,n===null?(i.next=t.pending=i,p1(t,i)):(i.next=n.next,t.pending=n.next=i)}}function p1(e,t){var{action:n,payload:a}=t,l=e.state;if(t.isTransition){var i=H.T,r={};H.T=r;try{var s=n(l,a),c=H.S;c!==null&&c(r,s),bm(e,t,s)}catch(f){Fd(e,t,f)}finally{i!==null&&r.types!==null&&(i.types=r.types),H.T=i}}else try{i=n(l,a),bm(e,t,i)}catch(f){Fd(e,t,f)}}function bm(e,t,n){n!==null&&typeof n==="object"&&typeof n.then==="function"?n.then(function(a){hm(e,t,a)},function(a){return Fd(e,t,a)}):hm(e,t,n)}function hm(e,t,n){t.status="fulfilled",t.value=n,m1(t),e.state=n,t=e.pending,t!==null&&(n=t.next,n===t?e.pending=null:(n=n.next,t.next=n,p1(e,n)))}function Fd(e,t,n){var a=e.pending;if(e.pending=null,a!==null){a=a.next;do t.status="rejected",t.reason=n,m1(t),t=t.next;while(t!==a)}e.action=null}function m1(e){e=e.listeners;for(var t=0;t<e.length;t++)(0,e[t])()}function b1(e,t){return t}function gm(e,t){if(K){var n=de.formState;if(n!==null){e:{var a=j;if(K){if(pe){t:{var l=pe;for(var i=Ct;l.nodeType!==8;){if(!i){l=null;break t}if(l=Tt(l.nextSibling),l===null){l=null;break t}}i=l.data,l=i==="F!"||i==="F"?l:null}if(l){pe=Tt(l.nextSibling),a=l.data==="F!";break e}}na(a)}a=!1}a&&(t=n[0])}}return n=Qe(),n.memoizedState=n.baseState=t,a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:b1,lastRenderedState:t},n.queue=a,n=T1.bind(null,j,a),a.dispatch=n,a=Gd(!1),i=qu.bind(null,j,!1,a.queue),a=Qe(),l={state:t,dispatch:null,action:e,pending:null},a.queue=l,n=nx.bind(null,j,l,i,n),l.dispatch=n,a.memoizedState=e,[t,n,!1]}function ym(e){var t=we();return h1(t,ce,e)}function h1(e,t,n){if(t=zu(e,t,b1)[0],e=Bo(wn)[0],typeof t==="object"&&t!==null&&typeof t.then==="function")try{var a=fr(t)}catch(r){if(r===Pl)throw hs;throw r}else a=t;t=we();var l=t.queue,i=l.dispatch;return n!==t.memoizedState&&(j.flags|=2048,Gl(9,{destroy:void 0},ax.bind(null,l,n),null)),[a,i,e]}function ax(e,t){e.action=t}function xm(e){var t=we(),n=ce;if(n!==null)return h1(t,n,e);we(),t=t.memoizedState,n=we();var a=n.queue.dispatch;return n.memoizedState=e,[t,a,!1]}function Gl(e,t,n,a){return e={tag:e,create:n,deps:a,inst:t,next:null},t=j.updateQueue,t===null&&(t=gs(),j.updateQueue=t),n=t.lastEffect,n===null?t.lastEffect=e.next=e:(a=n.next,n.next=e,e.next=a,t.lastEffect=e),e}function g1(){return we().memoizedState}function Lo(e,t,n,a){var l=Qe();j.flags|=e,l.memoizedState=Gl(1|t,{destroy:void 0},n,a===void 0?null:a)}function xs(e,t,n,a){var l=we();a=a===void 0?null:a;var i=l.memoizedState.inst;ce!==null&&a!==null&&Eu(a,ce.memoizedState.deps)?l.memoizedState=Gl(t,i,n,a):(j.flags|=e,l.memoizedState=Gl(1|t,i,n,a))}function vm(e,t){Lo(8390656,8,e,t)}function Ou(e,t){xs(2048,8,e,t)}function lx(e){j.flags|=4;var t=j.updateQueue;if(t===null)t=gs(),j.updateQueue=t,t.events=[e];else{var n=t.events;n===null?t.events=[e]:n.push(e)}}function y1(e){var t=we().memoizedState;return lx({ref:t,nextImpl:e}),function(){if((ne&2)!==0)throw Error(k(440));return t.impl.apply(void 0,arguments)}}function x1(e,t){return xs(4,2,e,t)}function v1(e,t){return xs(4,4,e,t)}function S1(e,t){if(typeof t==="function"){e=e();var n=t(e);return function(){typeof n==="function"?n():t(null)}}if(t!==null&&t!==void 0)return e=e(),t.current=e,function(){t.current=null}}function w1(e,t,n){n=n!==null&&n!==void 0?n.concat([e]):null,xs(4,4,S1.bind(null,t,e),n)}function Gu(){}function k1(e,t){var n=we();t=t===void 0?null:t;var a=n.memoizedState;if(t!==null&&Eu(t,a[1]))return a[0];return n.memoizedState=[e,t],e}function A1(e,t){var n=we();t=t===void 0?null:t;var a=n.memoizedState;if(t!==null&&Eu(t,a[1]))return a[0];if(a=e(),Ra){Pn(!0);try{e()}finally{Pn(!1)}}return n.memoizedState=[a,t],a}function Fu(e,t,n){if(n===void 0||(Sn&1073741824)!==0&&(X&261930)===0)return e.memoizedState=t;return e.memoizedState=n,e=cb(),j.lanes|=e,la|=e,n}function B1(e,t,n,a){if(mt(n,t))return n;if(Ol.current!==null)return e=Fu(e,n,a),mt(e,t)||(Ee=!0),e;if((Sn&42)===0||(Sn&1073741824)!==0&&(X&261930)===0)return Ee=!0,e.memoizedState=n;return e=cb(),j.lanes|=e,la|=e,t}function L1(e,t,n,a,l){var i=ae.p;ae.p=i!==0&&8>i?i:8;var r=H.T,s={};H.T=s,qu(e,!1,t,n);try{var c=l(),f=H.S;if(f!==null&&f(s,c),c!==null&&typeof c==="object"&&typeof c.then==="function"){var y=Wy(c,a);_i(e,t,y,Dt(e))}else _i(e,t,a,Dt(e))}catch(x){_i(e,t,{then:function(){},status:"rejected",reason:x},Dt())}finally{ae.p=i,r!==null&&s.types!==null&&(r.types=s.types),H.T=r}}function ix(){}function Md(e,t,n,a){if(e.tag!==5)throw Error(k(476));var l=E1(e).queue;L1(e,l,t,wa,n===null?ix:function(){return C1(e),n(a)})}function E1(e){var t=e.memoizedState;if(t!==null)return t;t={memoizedState:wa,baseState:wa,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:wn,lastRenderedState:wa},next:null};var n={};return t.next={memoizedState:n,baseState:n,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:wn,lastRenderedState:n},next:null},e.memoizedState=t,e=e.alternate,e!==null&&(e.memoizedState=t),t}function C1(e){var t=E1(e);t.next===null&&(t=e.alternate.memoizedState),_i(e,t.next.queue,{},Dt())}function Mu(){return Ie(nr)}function N1(){return we().memoizedState}function D1(){return we().memoizedState}function rx(e){for(var t=e.return;t!==null;){switch(t.tag){case 24:case 3:var n=Dt();e=La(n);var a=Ea(t,e,n);a!==null&&(et(a,t,n),Fi(a,t,n)),t={cache:wu()},e.payload=t;return}t=t.return}}function ox(e,t,n){var a=Dt();n={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null},vs(e)?R1(t,n):(n=yu(e,t,n,a),n!==null&&(et(n,e,a),z1(n,t,a)))}function T1(e,t,n){var a=Dt();_i(e,t,n,a)}function _i(e,t,n,a){var l={lane:a,revertLane:0,gesture:null,action:n,hasEagerState:!1,eagerState:null,next:null};if(vs(e))R1(t,l);else{var i=e.alternate;if(e.lanes===0&&(i===null||i.lanes===0)&&(i=t.lastRenderedReducer,i!==null))try{var r=t.lastRenderedState,s=i(r,n);if(l.hasEagerState=!0,l.eagerState=s,mt(s,r))return bs(e,t,l,0),de===null&&ms(),!1}catch(c){}finally{}if(n=yu(e,t,l,a),n!==null)return et(n,e,a),z1(n,t,a),!0}return!1}function qu(e,t,n,a){if(a={lane:2,revertLane:$u(),gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},vs(e)){if(t)throw Error(k(479))}else t=yu(e,n,a,2),t!==null&&et(t,e,2)}function vs(e){var t=e.alternate;return e===j||t!==null&&t===j}function R1(e,t){Cl=Qo=!0;var n=e.pending;n===null?t.next=t:(t.next=n.next,n.next=t),e.pending=t}function z1(e,t,n){if((n&4194048)!==0){var a=t.lanes;a&=e.pendingLanes,n|=a,t.lanes=n,g0(e,n)}}var Wi={readContext:Ie,use:ys,useCallback:xe,useContext:xe,useEffect:xe,useImperativeHandle:xe,useLayoutEffect:xe,useInsertionEffect:xe,useMemo:xe,useReducer:xe,useRef:xe,useState:xe,useDebugValue:xe,useDeferredValue:xe,useTransition:xe,useSyncExternalStore:xe,useId:xe,useHostTransitionStatus:xe,useFormState:xe,useActionState:xe,useOptimistic:xe,useMemoCache:xe,useCacheRefresh:xe};Wi.useEffectEvent=xe;var O1={readContext:Ie,use:ys,useCallback:function(e,t){return Qe().memoizedState=[e,t===void 0?null:t],e},useContext:Ie,useEffect:vm,useImperativeHandle:function(e,t,n){n=n!==null&&n!==void 0?n.concat([e]):null,Lo(4194308,4,S1.bind(null,t,e),n)},useLayoutEffect:function(e,t){return Lo(4194308,4,e,t)},useInsertionEffect:function(e,t){Lo(4,2,e,t)},useMemo:function(e,t){var n=Qe();t=t===void 0?null:t;var a=e();if(Ra){Pn(!0);try{e()}finally{Pn(!1)}}return n.memoizedState=[a,t],a},useReducer:function(e,t,n){var a=Qe();if(n!==void 0){var l=n(t);if(Ra){Pn(!0);try{n(t)}finally{Pn(!1)}}}else l=t;return a.memoizedState=a.baseState=l,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:l},a.queue=e,e=e.dispatch=ox.bind(null,j,e),[a.memoizedState,e]},useRef:function(e){var t=Qe();return e={current:e},t.memoizedState=e},useState:function(e){e=Gd(e);var t=e.queue,n=T1.bind(null,j,t);return t.dispatch=n,[e.memoizedState,n]},useDebugValue:Gu,useDeferredValue:function(e,t){var n=Qe();return Fu(n,e,t)},useTransition:function(){var e=Gd(!1);return e=L1.bind(null,j,e.queue,!0,!1),Qe().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,t,n){var a=j,l=Qe();if(K){if(n===void 0)throw Error(k(407));n=n()}else{if(n=t(),de===null)throw Error(k(349));(X&127)!==0||o1(a,t,n)}l.memoizedState=n;var i={value:n,getSnapshot:t};return l.queue=i,vm(c1.bind(null,a,i,e),[e]),a.flags|=2048,Gl(9,{destroy:void 0},s1.bind(null,a,i,n,t),null),n},useId:function(){var e=Qe(),t=de.identifierPrefix;if(K){var n=Zt,a=$t;n=(a&~(1<<32-pt(a)-1)).toString(32)+n,t="_"+t+"R_"+n,n=$o++,0<n&&(t+="H"+n.toString(32)),t+="_"}else n=ex++,t="_"+t+"r_"+n.toString(32)+"_";return e.memoizedState=t},useHostTransitionStatus:Mu,useFormState:gm,useActionState:gm,useOptimistic:function(e){var t=Qe();t.memoizedState=t.baseState=e;var n={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return t.queue=n,t=qu.bind(null,j,!0,n),n.dispatch=t,[e,t]},useMemoCache:Ru,useCacheRefresh:function(){return Qe().memoizedState=rx.bind(null,j)},useEffectEvent:function(e){var t=Qe(),n={impl:e};return t.memoizedState=n,function(){if((ne&2)!==0)throw Error(k(440));return n.impl.apply(void 0,arguments)}}},_u={readContext:Ie,use:ys,useCallback:k1,useContext:Ie,useEffect:Ou,useImperativeHandle:w1,useInsertionEffect:x1,useLayoutEffect:v1,useMemo:A1,useReducer:Bo,useRef:g1,useState:function(){return Bo(wn)},useDebugValue:Gu,useDeferredValue:function(e,t){var n=we();return B1(n,ce.memoizedState,e,t)},useTransition:function(){var e=Bo(wn)[0],t=we().memoizedState;return[typeof e==="boolean"?e:fr(e),t]},useSyncExternalStore:r1,useId:N1,useHostTransitionStatus:Mu,useFormState:ym,useActionState:ym,useOptimistic:function(e,t){var n=we();return f1(n,ce,e,t)},useMemoCache:Ru,useCacheRefresh:D1};_u.useEffectEvent=y1;var G1={readContext:Ie,use:ys,useCallback:k1,useContext:Ie,useEffect:Ou,useImperativeHandle:w1,useInsertionEffect:x1,useLayoutEffect:v1,useMemo:A1,useReducer:jc,useRef:g1,useState:function(){return jc(wn)},useDebugValue:Gu,useDeferredValue:function(e,t){var n=we();return ce===null?Fu(n,e,t):B1(n,ce.memoizedState,e,t)},useTransition:function(){var e=jc(wn)[0],t=we().memoizedState;return[typeof e==="boolean"?e:fr(e),t]},useSyncExternalStore:r1,useId:N1,useHostTransitionStatus:Mu,useFormState:xm,useActionState:xm,useOptimistic:function(e,t){var n=we();if(ce!==null)return f1(n,ce,e,t);return n.baseState=e,[e,n.queue.dispatch]},useMemoCache:Ru,useCacheRefresh:D1};G1.useEffectEvent=y1;function Qc(e,t,n,a){t=e.memoizedState,n=n(a,t),n=n===null||n===void 0?t:me({},t,n),e.memoizedState=n,e.lanes===0&&(e.updateQueue.baseState=n)}var qd={enqueueSetState:function(e,t,n){e=e._reactInternals;var a=Dt(),l=La(a);l.payload=t,n!==void 0&&n!==null&&(l.callback=n),t=Ea(e,l,a),t!==null&&(et(t,e,a),Fi(t,e,a))},enqueueReplaceState:function(e,t,n){e=e._reactInternals;var a=Dt(),l=La(a);l.tag=1,l.payload=t,n!==void 0&&n!==null&&(l.callback=n),t=Ea(e,l,a),t!==null&&(et(t,e,a),Fi(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var n=Dt(),a=La(n);a.tag=2,t!==void 0&&t!==null&&(a.callback=t),t=Ea(e,a,n),t!==null&&(et(t,e,n),Fi(t,e,n))}};function Sm(e,t,n,a,l,i,r){return e=e.stateNode,typeof e.shouldComponentUpdate==="function"?e.shouldComponentUpdate(a,i,r):t.prototype&&t.prototype.isPureReactComponent?!Zi(n,a)||!Zi(l,i):!0}function wm(e,t,n,a){e=t.state,typeof t.componentWillReceiveProps==="function"&&t.componentWillReceiveProps(n,a),typeof t.UNSAFE_componentWillReceiveProps==="function"&&t.UNSAFE_componentWillReceiveProps(n,a),t.state!==e&&qd.enqueueReplaceState(t,t.state,null)}function za(e,t){var n=t;if("ref"in t){n={};for(var a in t)a!=="ref"&&(n[a]=t[a])}if(e=e.defaultProps){n===t&&(n=me({},n));for(var l in e)n[l]===void 0&&(n[l]=e[l])}return n}function sx(e){_o(e)}function cx(e){console.error(e)}function dx(e){_o(e)}function Zo(e,t){try{var n=e.onUncaughtError;n(t.value,{componentStack:t.stack})}catch(a){setTimeout(function(){throw a})}}function km(e,t,n){try{var a=e.onCaughtError;a(n.value,{componentStack:n.stack,errorBoundary:t.tag===1?t.stateNode:null})}catch(l){setTimeout(function(){throw l})}}function _d(e,t,n){return n=La(n),n.tag=3,n.payload={element:null},n.callback=function(){Zo(e,t)},n}function F1(e){return e=La(e),e.tag=3,e}function M1(e,t,n,a){var l=n.type.getDerivedStateFromError;if(typeof l==="function"){var i=a.value;e.payload=function(){return l(i)},e.callback=function(){km(t,n,a)}}var r=n.stateNode;r!==null&&typeof r.componentDidCatch==="function"&&(e.callback=function(){km(t,n,a),typeof l!=="function"&&(Xn===null?Xn=new Set([this]):Xn.add(this));var s=a.stack;this.componentDidCatch(a.value,{componentStack:s!==null?s:""})})}function ux(e,t,n,a,l){if(n.flags|=32768,a!==null&&typeof a==="object"&&typeof a.then==="function"){if(t=n.alternate,t!==null&&Vl(t,n,l,!0),n=bt.current,n!==null){switch(n.tag){case 31:case 13:return Nt===null?Wo():n.alternate===null&&ve===0&&(ve=3),n.flags&=-257,n.flags|=65536,n.lanes=l,a===Po?n.flags|=16384:(t=n.updateQueue,t===null?n.updateQueue=new Set([a]):t.add(a),ad(e,a,l)),!1;case 22:return n.flags|=65536,a===Po?n.flags|=16384:(t=n.updateQueue,t===null?(t={transitions:null,markerInstances:null,retryQueue:new Set([a])},n.updateQueue=t):(n=t.retryQueue,n===null?t.retryQueue=new Set([a]):n.add(a)),ad(e,a,l)),!1}throw Error(k(435,n.tag))}return ad(e,a,l),Wo(),!1}if(K)return t=bt.current,t!==null?((t.flags&65536)===0&&(t.flags|=256),t.flags|=65536,t.lanes=l,a!==Ld&&(e=Error(k(422),{cause:a}),Xi(Et(e,n)))):(a!==Ld&&(t=Error(k(423),{cause:a}),Xi(Et(t,n))),e=e.current.alternate,e.flags|=65536,l&=-l,e.lanes|=l,a=Et(a,n),l=_d(e.stateNode,a,l),Uc(e,l),ve!==4&&(ve=2)),!1;var i=Error(k(520),{cause:a});if(i=Et(i,n),Vi===null?Vi=[i]:Vi.push(i),ve!==4&&(ve=2),t===null)return!0;a=Et(a,n),n=t;do{switch(n.tag){case 3:return n.flags|=65536,e=l&-l,n.lanes|=e,e=_d(n.stateNode,a,e),Uc(n,e),!1;case 1:if(t=n.type,i=n.stateNode,(n.flags&128)===0&&(typeof t.getDerivedStateFromError==="function"||i!==null&&typeof i.componentDidCatch==="function"&&(Xn===null||!Xn.has(i))))return n.flags|=65536,l&=-l,n.lanes|=l,l=F1(l),M1(l,e,n,a),Uc(n,l),!1}n=n.return}while(n!==null);return!1}var Iu=Error(k(461)),Ee=!1;function Me(e,t,n,a){t.child=e===null?e1(t,null,n,a):Ta(t,e.child,n,a)}function Am(e,t,n,a,l){n=n.render;var i=t.ref;if("ref"in a){var r={};for(var s in a)s!=="ref"&&(r[s]=a[s])}else r=a;if(Da(t),a=Cu(e,t,n,r,i,l),s=Nu(),e!==null&&!Ee)return Du(e,t,l),kn(e,t,l);return K&&s&&vu(t),t.flags|=1,Me(e,t,a,l),t.child}function Bm(e,t,n,a,l){if(e===null){var i=n.type;if(typeof i==="function"&&!xu(i)&&i.defaultProps===void 0&&n.compare===null)return t.tag=15,t.type=i,q1(e,t,i,a,l);return e=ko(n.type,null,a,t,t.mode,l),e.ref=t.ref,e.return=t,t.child=e}if(i=e.child,!Hu(e,l)){var r=i.memoizedProps;if(n=n.compare,n=n!==null?n:Zi,n(r,a)&&e.ref===t.ref)return kn(e,t,l)}return t.flags|=1,e=gn(i,a),e.ref=t.ref,e.return=t,t.child=e}function q1(e,t,n,a,l){if(e!==null){var i=e.memoizedProps;if(Zi(i,a)&&e.ref===t.ref)if(Ee=!1,t.pendingProps=a=i,Hu(e,l))(e.flags&131072)!==0&&(Ee=!0);else return t.lanes=e.lanes,kn(e,t,l)}return Id(e,t,n,a,l)}function _1(e,t,n,a){var l=a.children,i=e!==null?e.memoizedState:null;if(e===null&&t.stateNode===null&&(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),a.mode==="hidden"){if((t.flags&128)!==0){if(i=i!==null?i.baseLanes|n:n,e!==null){a=t.child=e.child;for(l=0;a!==null;)l=l|a.lanes|a.childLanes,a=a.sibling;a=l&~i}else a=0,t.child=null;return Lm(e,t,i,n,a)}if((n&536870912)!==0)t.memoizedState={baseLanes:0,cachePool:null},e!==null&&Ao(t,i!==null?i.cachePool:null),i!==null?mm(t,i):zd(),a1(t);else return a=t.lanes=536870912,Lm(e,t,i!==null?i.baseLanes|n:n,n,a)}else i!==null?(Ao(t,i.cachePool),mm(t,i),Hn(t),t.memoizedState=null):(e!==null&&Ao(t,null),zd(),Hn(t));return Me(e,t,l,n),t.child}function Ci(e,t){return e!==null&&e.tag===22||t.stateNode!==null||(t.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),t.sibling}function Lm(e,t,n,a,l){var i=ku();return i=i===null?null:{parent:Le._currentValue,pool:i},t.memoizedState={baseLanes:n,cachePool:i},e!==null&&Ao(t,null),zd(),a1(t),e!==null&&Vl(e,t,a,!0),t.childLanes=l,null}function Eo(e,t){return t=Yo({mode:t.mode,children:t.children},e.mode),t.ref=e.ref,e.child=t,t.return=e,t}function Em(e,t,n){return Ta(t,e.child,null,n),e=Eo(t,t.pendingProps),e.flags|=2,st(t),t.memoizedState=null,e}function fx(e,t,n){var a=t.pendingProps,l=(t.flags&128)!==0;if(t.flags&=-129,e===null){if(K){if(a.mode==="hidden")return e=Eo(t,a),t.lanes=536870912,Ci(null,e);if(Od(t),(e=pe)?(e=Rb(e,Ct),e=e!==null&&e.data==="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:ta!==null?{id:$t,overflow:Zt}:null,retryLane:536870912,hydrationErrors:null},n=$0(e),n.return=t,t.child=n,_e=t,pe=null)):e=null,e===null)throw na(t);return t.lanes=536870912,null}return Eo(t,a)}var i=e.memoizedState;if(i!==null){var r=i.dehydrated;if(Od(t),l)if(t.flags&256)t.flags&=-257,t=Em(e,t,n);else if(t.memoizedState!==null)t.child=e.child,t.flags|=128,t=null;else throw Error(k(558));else if(Ee||Vl(e,t,n,!1),l=(n&e.childLanes)!==0,Ee||l){if(a=de,a!==null&&(r=y0(a,n),r!==0&&r!==i.retryLane))throw i.retryLane=r,Ma(e,r),et(a,e,r),Iu;Wo(),t=Em(e,t,n)}else e=i.treeContext,pe=Tt(r.nextSibling),_e=t,K=!0,Yn=null,Ct=!1,e!==null&&Y0(t,e),t=Eo(t,a),t.flags|=4096;return t}return e=gn(e.child,{mode:a.mode,children:a.children}),e.ref=t.ref,t.child=e,e.return=t,e}function Co(e,t){var n=t.ref;if(n===null)e!==null&&e.ref!==null&&(t.flags|=4194816);else{if(typeof n!=="function"&&typeof n!=="object")throw Error(k(284));if(e===null||e.ref!==n)t.flags|=4194816}}function Id(e,t,n,a,l){if(Da(t),n=Cu(e,t,n,a,void 0,l),a=Nu(),e!==null&&!Ee)return Du(e,t,l),kn(e,t,l);return K&&a&&vu(t),t.flags|=1,Me(e,t,n,l),t.child}function Cm(e,t,n,a,l,i){if(Da(t),t.updateQueue=null,n=i1(t,a,n,l),l1(e),a=Nu(),e!==null&&!Ee)return Du(e,t,i),kn(e,t,i);return K&&a&&vu(t),t.flags|=1,Me(e,t,n,i),t.child}function Nm(e,t,n,a,l){if(Da(t),t.stateNode===null){var i=xl,r=n.contextType;typeof r==="object"&&r!==null&&(i=Ie(r)),i=new n(a,i),t.memoizedState=i.state!==null&&i.state!==void 0?i.state:null,i.updater=qd,t.stateNode=i,i._reactInternals=t,i=t.stateNode,i.props=a,i.state=t.memoizedState,i.refs={},Bu(t),r=n.contextType,i.context=typeof r==="object"&&r!==null?Ie(r):xl,i.state=t.memoizedState,r=n.getDerivedStateFromProps,typeof r==="function"&&(Qc(t,n,r,a),i.state=t.memoizedState),typeof n.getDerivedStateFromProps==="function"||typeof i.getSnapshotBeforeUpdate==="function"||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(r=i.state,typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount(),r!==i.state&&qd.enqueueReplaceState(i,i.state,null),qi(t,a,i,l),Mi(),i.state=t.memoizedState),typeof i.componentDidMount==="function"&&(t.flags|=4194308),a=!0}else if(e===null){i=t.stateNode;var s=t.memoizedProps,c=za(n,s);i.props=c;var f=i.context,y=n.contextType;r=xl,typeof y==="object"&&y!==null&&(r=Ie(y));var x=n.getDerivedStateFromProps;y=typeof x==="function"||typeof i.getSnapshotBeforeUpdate==="function",s=t.pendingProps!==s,y||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(s||f!==r)&&wm(t,i,a,r),qn=!1;var b=t.memoizedState;i.state=b,qi(t,a,i,l),Mi(),f=t.memoizedState,s||b!==f||qn?(typeof x==="function"&&(Qc(t,n,x,a),f=t.memoizedState),(c=qn||Sm(t,n,c,a,b,f,r))?(y||typeof i.UNSAFE_componentWillMount!=="function"&&typeof i.componentWillMount!=="function"||(typeof i.componentWillMount==="function"&&i.componentWillMount(),typeof i.UNSAFE_componentWillMount==="function"&&i.UNSAFE_componentWillMount()),typeof i.componentDidMount==="function"&&(t.flags|=4194308)):(typeof i.componentDidMount==="function"&&(t.flags|=4194308),t.memoizedProps=a,t.memoizedState=f),i.props=a,i.state=f,i.context=r,a=c):(typeof i.componentDidMount==="function"&&(t.flags|=4194308),a=!1)}else{i=t.stateNode,Td(e,t),r=t.memoizedProps,y=za(n,r),i.props=y,x=t.pendingProps,b=i.context,f=n.contextType,c=xl,typeof f==="object"&&f!==null&&(c=Ie(f)),s=n.getDerivedStateFromProps,(f=typeof s==="function"||typeof i.getSnapshotBeforeUpdate==="function")||typeof i.UNSAFE_componentWillReceiveProps!=="function"&&typeof i.componentWillReceiveProps!=="function"||(r!==x||b!==c)&&wm(t,i,a,c),qn=!1,b=t.memoizedState,i.state=b,qi(t,a,i,l),Mi();var h=t.memoizedState;r!==x||b!==h||qn||e!==null&&e.dependencies!==null&&Vo(e.dependencies)?(typeof s==="function"&&(Qc(t,n,s,a),h=t.memoizedState),(y=qn||Sm(t,n,y,a,b,h,c)||e!==null&&e.dependencies!==null&&Vo(e.dependencies))?(f||typeof i.UNSAFE_componentWillUpdate!=="function"&&typeof i.componentWillUpdate!=="function"||(typeof i.componentWillUpdate==="function"&&i.componentWillUpdate(a,h,c),typeof i.UNSAFE_componentWillUpdate==="function"&&i.UNSAFE_componentWillUpdate(a,h,c)),typeof i.componentDidUpdate==="function"&&(t.flags|=4),typeof i.getSnapshotBeforeUpdate==="function"&&(t.flags|=1024)):(typeof i.componentDidUpdate!=="function"||r===e.memoizedProps&&b===e.memoizedState||(t.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||r===e.memoizedProps&&b===e.memoizedState||(t.flags|=1024),t.memoizedProps=a,t.memoizedState=h),i.props=a,i.state=h,i.context=c,a=y):(typeof i.componentDidUpdate!=="function"||r===e.memoizedProps&&b===e.memoizedState||(t.flags|=4),typeof i.getSnapshotBeforeUpdate!=="function"||r===e.memoizedProps&&b===e.memoizedState||(t.flags|=1024),a=!1)}return i=a,Co(e,t),a=(t.flags&128)!==0,i||a?(i=t.stateNode,n=a&&typeof n.getDerivedStateFromError!=="function"?null:i.render(),t.flags|=1,e!==null&&a?(t.child=Ta(t,e.child,null,l),t.child=Ta(t,null,n,l)):Me(e,t,n,l),t.memoizedState=i.state,e=t.child):e=kn(e,t,l),e}function Dm(e,t,n,a){return Na(),t.flags|=256,Me(e,t,n,a),t.child}var $c={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function Zc(e){return{baseLanes:e,cachePool:J0()}}function Yc(e,t,n){return e=e!==null?e.childLanes&~n:0,t&&(e|=dt),e}function I1(e,t,n){var a=t.pendingProps,l=!1,i=(t.flags&128)!==0,r;if((r=i)||(r=e!==null&&e.memoizedState===null?!1:(Se.current&2)!==0),r&&(l=!0,t.flags&=-129),r=(t.flags&32)!==0,t.flags&=-33,e===null){if(K){if(l?In(t):Hn(t),(e=pe)?(e=Rb(e,Ct),e=e!==null&&e.data!=="&"?e:null,e!==null&&(t.memoizedState={dehydrated:e,treeContext:ta!==null?{id:$t,overflow:Zt}:null,retryLane:536870912,hydrationErrors:null},n=$0(e),n.return=t,t.child=n,_e=t,pe=null)):e=null,e===null)throw na(t);return nu(e)?t.lanes=32:t.lanes=536870912,null}var s=a.children;if(a=a.fallback,l)return Hn(t),l=t.mode,s=Yo({mode:"hidden",children:s},l),a=ka(a,l,n,null),s.return=t,a.return=t,s.sibling=a,t.child=s,a=t.child,a.memoizedState=Zc(n),a.childLanes=Yc(e,r,n),t.memoizedState=$c,Ci(null,a);return In(t),Hd(t,s)}var c=e.memoizedState;if(c!==null&&(s=c.dehydrated,s!==null)){if(i)t.flags&256?(In(t),t.flags&=-257,t=Xc(e,t,n)):t.memoizedState!==null?(Hn(t),t.child=e.child,t.flags|=128,t=null):(Hn(t),s=a.fallback,l=t.mode,a=Yo({mode:"visible",children:a.children},l),s=ka(s,l,n,null),s.flags|=2,a.return=t,s.return=t,a.sibling=s,t.child=a,Ta(t,e.child,null,n),a=t.child,a.memoizedState=Zc(n),a.childLanes=Yc(e,r,n),t.memoizedState=$c,t=Ci(null,a));else if(In(t),nu(s)){if(r=s.nextSibling&&s.nextSibling.dataset,r)var f=r.dgst;r=f,a=Error(k(419)),a.stack="",a.digest=r,Xi({value:a,source:null,stack:null}),t=Xc(e,t,n)}else if(Ee||Vl(e,t,n,!1),r=(n&e.childLanes)!==0,Ee||r){if(r=de,r!==null&&(a=y0(r,n),a!==0&&a!==c.retryLane))throw c.retryLane=a,Ma(e,a),et(r,e,a),Iu;tu(s)||Wo(),t=Xc(e,t,n)}else tu(s)?(t.flags|=192,t.child=e.child,t=null):(e=c.treeContext,pe=Tt(s.nextSibling),_e=t,K=!0,Yn=null,Ct=!1,e!==null&&Y0(t,e),t=Hd(t,a.children),t.flags|=4096);return t}if(l)return Hn(t),s=a.fallback,l=t.mode,c=e.child,f=c.sibling,a=gn(c,{mode:"hidden",children:a.children}),a.subtreeFlags=c.subtreeFlags&65011712,f!==null?s=gn(f,s):(s=ka(s,l,n,null),s.flags|=2),s.return=t,a.return=t,a.sibling=s,t.child=a,Ci(null,a),a=t.child,s=e.child.memoizedState,s===null?s=Zc(n):(l=s.cachePool,l!==null?(c=Le._currentValue,l=l.parent!==c?{parent:c,pool:c}:l):l=J0(),s={baseLanes:s.baseLanes|n,cachePool:l}),a.memoizedState=s,a.childLanes=Yc(e,r,n),t.memoizedState=$c,Ci(e.child,a);return In(t),n=e.child,e=n.sibling,n=gn(n,{mode:"visible",children:a.children}),n.return=t,n.sibling=null,e!==null&&(r=t.deletions,r===null?(t.deletions=[e],t.flags|=16):r.push(e)),t.child=n,t.memoizedState=null,n}function Hd(e,t){return t=Yo({mode:"visible",children:t},e.mode),t.return=e,e.child=t}function Yo(e,t){return e=ct(22,e,null,t),e.lanes=0,e}function Xc(e,t,n){return Ta(t,e.child,null,n),e=Hd(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function Tm(e,t,n){e.lanes|=t;var a=e.alternate;a!==null&&(a.lanes|=t),Cd(e.return,t,n)}function Jc(e,t,n,a,l,i){var r=e.memoizedState;r===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:a,tail:n,tailMode:l,treeForkCount:i}:(r.isBackwards=t,r.rendering=null,r.renderingStartTime=0,r.last=a,r.tail=n,r.tailMode=l,r.treeForkCount=i)}function H1(e,t,n){var a=t.pendingProps,l=a.revealOrder,i=a.tail;a=a.children;var r=Se.current,s=(r&2)!==0;if(s?(r=r&1|2,t.flags|=128):r&=1,ue(Se,r),Me(e,t,a,n),a=K?Yi:0,!s&&e!==null&&(e.flags&128)!==0)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Tm(e,n,t);else if(e.tag===19)Tm(e,n,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(l){case"forwards":n=t.child;for(l=null;n!==null;)e=n.alternate,e!==null&&jo(e)===null&&(l=n),n=n.sibling;n=l,n===null?(l=t.child,t.child=null):(l=n.sibling,n.sibling=null),Jc(t,!1,l,n,i,a);break;case"backwards":case"unstable_legacy-backwards":n=null,l=t.child;for(t.child=null;l!==null;){if(e=l.alternate,e!==null&&jo(e)===null){t.child=l;break}e=l.sibling,l.sibling=n,n=l,l=e}Jc(t,!0,n,null,i,a);break;case"together":Jc(t,!1,null,null,void 0,a);break;default:t.memoizedState=null}return t.child}function kn(e,t,n){if(e!==null&&(t.dependencies=e.dependencies),la|=t.lanes,(n&t.childLanes)===0)if(e!==null){if(Vl(e,t,n,!1),(n&t.childLanes)===0)return null}else return null;if(e!==null&&t.child!==e.child)throw Error(k(153));if(t.child!==null){e=t.child,n=gn(e,e.pendingProps),t.child=n;for(n.return=t;e.sibling!==null;)e=e.sibling,n=n.sibling=gn(e,e.pendingProps),n.return=t;n.sibling=null}return t.child}function Hu(e,t){if((e.lanes&t)!==0)return!0;return e=e.dependencies,e!==null&&Vo(e)?!0:!1}function px(e,t,n){switch(t.tag){case 3:Go(t,t.stateNode.containerInfo),_n(t,Le,e.memoizedState.cache),Na();break;case 27:case 5:bd(t);break;case 4:Go(t,t.stateNode.containerInfo);break;case 10:_n(t,t.type,t.memoizedProps.value);break;case 31:if(t.memoizedState!==null)return t.flags|=128,Od(t),null;break;case 13:var a=t.memoizedState;if(a!==null){if(a.dehydrated!==null)return In(t),t.flags|=128,null;if((n&t.child.childLanes)!==0)return I1(e,t,n);return In(t),e=kn(e,t,n),e!==null?e.sibling:null}In(t);break;case 19:var l=(e.flags&128)!==0;if(a=(n&t.childLanes)!==0,a||(Vl(e,t,n,!1),a=(n&t.childLanes)!==0),l){if(a)return H1(e,t,n);t.flags|=128}if(l=t.memoizedState,l!==null&&(l.rendering=null,l.tail=null,l.lastEffect=null),ue(Se,Se.current),a)break;else return null;case 22:return t.lanes=0,_1(e,t,n,t.pendingProps);case 24:_n(t,Le,e.memoizedState.cache)}return kn(e,t,n)}function V1(e,t,n){if(e!==null)if(e.memoizedProps!==t.pendingProps)Ee=!0;else{if(!Hu(e,n)&&(t.flags&128)===0)return Ee=!1,px(e,t,n);Ee=(e.flags&131072)!==0?!0:!1}else Ee=!1,K&&(t.flags&1048576)!==0&&Z0(t,Yi,t.index);switch(t.lanes=0,t.tag){case 16:e:{var a=t.pendingProps;if(e=va(t.elementType),t.type=e,typeof e==="function")xu(e)?(a=za(e,a),t.tag=1,t=Nm(null,t,e,a,n)):(t.tag=0,t=Id(null,t,e,a,n));else{if(e!==void 0&&e!==null){var l=e.$$typeof;if(l===ru){t.tag=11,t=Am(null,t,e,a,n);break e}else if(l===ou){t.tag=14,t=Bm(null,t,e,a,n);break e}}throw t=pd(e)||e,Error(k(306,t,""))}}return t;case 0:return Id(e,t,t.type,t.pendingProps,n);case 1:return a=t.type,l=za(a,t.pendingProps),Nm(e,t,a,l,n);case 3:e:{if(Go(t,t.stateNode.containerInfo),e===null)throw Error(k(387));a=t.pendingProps;var i=t.memoizedState;l=i.element,Td(e,t),qi(t,a,null,n);var r=t.memoizedState;if(a=r.cache,_n(t,Le,a),a!==i.cache&&Nd(t,[Le],n,!0),Mi(),a=r.element,i.isDehydrated)if(i={element:a,isDehydrated:!1,cache:r.cache},t.updateQueue.baseState=i,t.memoizedState=i,t.flags&256){t=Dm(e,t,a,n);break e}else if(a!==l){l=Et(Error(k(424)),t),Xi(l),t=Dm(e,t,a,n);break e}else{switch(e=t.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}pe=Tt(e.firstChild),_e=t,K=!0,Yn=null,Ct=!0,n=e1(t,null,a,n);for(t.child=n;n;)n.flags=n.flags&-3|4096,n=n.sibling}else{if(Na(),a===l){t=kn(e,t,n);break e}Me(e,t,a,n)}t=t.child}return t;case 26:return Co(e,t),e===null?(n=Jm(t.type,null,t.pendingProps,null))?t.memoizedState=n:K||(n=t.type,e=t.pendingProps,a=as(Zn.current).createElement(n),a[qe]=t,a[tt]=e,He(a,n,e),Re(a),t.stateNode=a):t.memoizedState=Jm(t.type,e.memoizedProps,t.pendingProps,e.memoizedState),null;case 27:return bd(t),e===null&&K&&(a=t.stateNode=zb(t.type,t.pendingProps,Zn.current),_e=t,Ct=!0,l=pe,ra(t.type)?(au=l,pe=Tt(a.firstChild)):pe=l),Me(e,t,t.pendingProps.children,n),Co(e,t),e===null&&(t.flags|=4194304),t.child;case 5:if(e===null&&K){if(l=a=pe)a=Hx(a,t.type,t.pendingProps,Ct),a!==null?(t.stateNode=a,_e=t,pe=Tt(a.firstChild),Ct=!1,l=!0):l=!1;l||na(t)}return bd(t),l=t.type,i=t.pendingProps,r=e!==null?e.memoizedProps:null,a=i.children,Wd(l,i)?a=null:r!==null&&Wd(l,r)&&(t.flags|=32),t.memoizedState!==null&&(l=Cu(e,t,tx,null,null,n),nr._currentValue=l),Co(e,t),Me(e,t,a,n),t.child;case 6:if(e===null&&K){if(e=n=pe)n=Vx(n,t.pendingProps,Ct),n!==null?(t.stateNode=n,_e=t,pe=null,e=!0):e=!1;e||na(t)}return null;case 13:return I1(e,t,n);case 4:return Go(t,t.stateNode.containerInfo),a=t.pendingProps,e===null?t.child=Ta(t,null,a,n):Me(e,t,a,n),t.child;case 11:return Am(e,t,t.type,t.pendingProps,n);case 7:return Me(e,t,t.pendingProps,n),t.child;case 8:return Me(e,t,t.pendingProps.children,n),t.child;case 12:return Me(e,t,t.pendingProps.children,n),t.child;case 10:return a=t.pendingProps,_n(t,t.type,a.value),Me(e,t,a.children,n),t.child;case 9:return l=t.type._context,a=t.pendingProps.children,Da(t),l=Ie(l),a=a(l),t.flags|=1,Me(e,t,a,n),t.child;case 14:return Bm(e,t,t.type,t.pendingProps,n);case 15:return q1(e,t,t.type,t.pendingProps,n);case 19:return H1(e,t,n);case 31:return fx(e,t,n);case 22:return _1(e,t,n,t.pendingProps);case 24:return Da(t),a=Ie(Le),e===null?(l=ku(),l===null&&(l=de,i=wu(),l.pooledCache=i,i.refCount++,i!==null&&(l.pooledCacheLanes|=n),l=i),t.memoizedState={parent:a,cache:l},Bu(t),_n(t,Le,l)):((e.lanes&n)!==0&&(Td(e,t),qi(t,null,null,n),Mi()),l=e.memoizedState,i=t.memoizedState,l.parent!==a?(l={parent:a,cache:a},t.memoizedState=l,t.lanes===0&&(t.memoizedState=t.updateQueue.baseState=l),_n(t,Le,a)):(a=i.cache,_n(t,Le,a),a!==l.cache&&Nd(t,[Le],n,!0))),Me(e,t,t.pendingProps.children,n),t.child;case 29:throw t.pendingProps}throw Error(k(156,t.tag))}function sn(e){e.flags|=4}function Kc(e,t,n,a,l){if(t=(e.mode&32)!==0)t=!1;if(t){if(e.flags|=16777216,(l&335544128)===l)if(e.stateNode.complete)e.flags|=8192;else if(fb())e.flags|=8192;else throw Ba=Po,Au}else e.flags&=-16777217}function Rm(e,t){if(t.type!=="stylesheet"||(t.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!Fb(t))if(fb())e.flags|=8192;else throw Ba=Po,Au}function po(e,t){t!==null&&(e.flags|=4),e.flags&16384&&(t=e.tag!==22?b0():536870912,e.lanes|=t,Fl|=t)}function vi(e,t){if(!K)switch(e.tailMode){case"hidden":t=e.tail;for(var n=null;t!==null;)t.alternate!==null&&(n=t),t=t.sibling;n===null?e.tail=null:n.sibling=null;break;case"collapsed":n=e.tail;for(var a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:a.sibling=null}}function fe(e){var t=e.alternate!==null&&e.alternate.child===e.child,n=0,a=0;if(t)for(var l=e.child;l!==null;)n|=l.lanes|l.childLanes,a|=l.subtreeFlags&65011712,a|=l.flags&65011712,l.return=e,l=l.sibling;else for(l=e.child;l!==null;)n|=l.lanes|l.childLanes,a|=l.subtreeFlags,a|=l.flags,l.return=e,l=l.sibling;return e.subtreeFlags|=a,e.childLanes=n,t}function mx(e,t,n){var a=t.pendingProps;switch(Su(t),t.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return fe(t),null;case 1:return fe(t),null;case 3:if(n=t.stateNode,a=null,e!==null&&(a=e.memoizedState.cache),t.memoizedState.cache!==a&&(t.flags|=2048),yn(Le),Dl(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),e===null||e.child===null)rl(t)?sn(t):e===null||e.memoizedState.isDehydrated&&(t.flags&256)===0||(t.flags|=1024,Pc());return fe(t),null;case 26:var{type:l,memoizedState:i}=t;return e===null?(sn(t),i!==null?(fe(t),Rm(t,i)):(fe(t),Kc(t,l,null,a,n))):i?i!==e.memoizedState?(sn(t),fe(t),Rm(t,i)):(fe(t),t.flags&=-16777217):(e=e.memoizedProps,e!==a&&sn(t),fe(t),Kc(t,l,e,a,n)),null;case 27:if(Fo(t),n=Zn.current,l=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&sn(t);else{if(!a){if(t.stateNode===null)throw Error(k(166));return fe(t),null}e=Xt.current,rl(t)?om(t,e):(e=zb(l,a,n),t.stateNode=e,sn(t))}return fe(t),null;case 5:if(Fo(t),l=t.type,e!==null&&t.stateNode!=null)e.memoizedProps!==a&&sn(t);else{if(!a){if(t.stateNode===null)throw Error(k(166));return fe(t),null}if(i=Xt.current,rl(t))om(t,i);else{var r=as(Zn.current);switch(i){case 1:i=r.createElementNS("http://www.w3.org/2000/svg",l);break;case 2:i=r.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;default:switch(l){case"svg":i=r.createElementNS("http://www.w3.org/2000/svg",l);break;case"math":i=r.createElementNS("http://www.w3.org/1998/Math/MathML",l);break;case"script":i=r.createElement("div"),i.innerHTML="<script></script>",i=i.removeChild(i.firstChild);break;case"select":i=typeof a.is==="string"?r.createElement("select",{is:a.is}):r.createElement("select"),a.multiple?i.multiple=!0:a.size&&(i.size=a.size);break;default:i=typeof a.is==="string"?r.createElement(l,{is:a.is}):r.createElement(l)}}i[qe]=t,i[tt]=a;e:for(r=t.child;r!==null;){if(r.tag===5||r.tag===6)i.appendChild(r.stateNode);else if(r.tag!==4&&r.tag!==27&&r.child!==null){r.child.return=r,r=r.child;continue}if(r===t)break e;for(;r.sibling===null;){if(r.return===null||r.return===t)break e;r=r.return}r.sibling.return=r.return,r=r.sibling}t.stateNode=i;e:switch(He(i,l,a),l){case"button":case"input":case"select":case"textarea":a=!!a.autoFocus;break e;case"img":a=!0;break e;default:a=!1}a&&sn(t)}}return fe(t),Kc(t,t.type,e===null?null:e.memoizedProps,t.pendingProps,n),null;case 6:if(e&&t.stateNode!=null)e.memoizedProps!==a&&sn(t);else{if(typeof a!=="string"&&t.stateNode===null)throw Error(k(166));if(e=Zn.current,rl(t)){if(e=t.stateNode,n=t.memoizedProps,a=null,l=_e,l!==null)switch(l.tag){case 27:case 5:a=l.memoizedProps}e[qe]=t,e=e.nodeValue===n||a!==null&&a.suppressHydrationWarning===!0||Nb(e.nodeValue,n)?!0:!1,e||na(t,!0)}else e=as(e).createTextNode(a),e[qe]=t,t.stateNode=e}return fe(t),null;case 31:if(n=t.memoizedState,e===null||e.memoizedState!==null){if(a=rl(t),n!==null){if(e===null){if(!a)throw Error(k(318));if(e=t.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(k(557));e[qe]=t}else Na(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;fe(t),e=!1}else n=Pc(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=n),e=!0;if(!e){if(t.flags&256)return st(t),t;return st(t),null}if((t.flags&128)!==0)throw Error(k(558))}return fe(t),null;case 13:if(a=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(l=rl(t),a!==null&&a.dehydrated!==null){if(e===null){if(!l)throw Error(k(318));if(l=t.memoizedState,l=l!==null?l.dehydrated:null,!l)throw Error(k(317));l[qe]=t}else Na(),(t.flags&128)===0&&(t.memoizedState=null),t.flags|=4;fe(t),l=!1}else l=Pc(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=l),l=!0;if(!l){if(t.flags&256)return st(t),t;return st(t),null}}if(st(t),(t.flags&128)!==0)return t.lanes=n,t;return n=a!==null,e=e!==null&&e.memoizedState!==null,n&&(a=t.child,l=null,a.alternate!==null&&a.alternate.memoizedState!==null&&a.alternate.memoizedState.cachePool!==null&&(l=a.alternate.memoizedState.cachePool.pool),i=null,a.memoizedState!==null&&a.memoizedState.cachePool!==null&&(i=a.memoizedState.cachePool.pool),i!==l&&(a.flags|=2048)),n!==e&&n&&(t.child.flags|=8192),po(t,t.updateQueue),fe(t),null;case 4:return Dl(),e===null&&Eb(t.stateNode.containerInfo),fe(t),null;case 10:return yn(t.type),fe(t),null;case 19:if(ze(Se),a=t.memoizedState,a===null)return fe(t),null;if(l=(t.flags&128)!==0,i=a.rendering,i===null)if(l)vi(a,!1);else{if(ve!==0||e!==null&&(e.flags&128)!==0)for(e=t.child;e!==null;){if(i=jo(e),i!==null){t.flags|=128,vi(a,!1),e=i.updateQueue,t.updateQueue=e,po(t,e),t.subtreeFlags=0,e=n;for(n=t.child;n!==null;)Q0(n,e),n=n.sibling;return ue(Se,Se.current&1|2),K&&fn(t,a.treeForkCount),t.child}e=e.sibling}a.tail!==null&&ut()>Jo&&(t.flags|=128,l=!0,vi(a,!1),t.lanes=4194304)}else{if(!l)if(e=jo(i),e!==null){if(t.flags|=128,l=!0,e=e.updateQueue,t.updateQueue=e,po(t,e),vi(a,!0),a.tail===null&&a.tailMode==="hidden"&&!i.alternate&&!K)return fe(t),null}else 2*ut()-a.renderingStartTime>Jo&&n!==536870912&&(t.flags|=128,l=!0,vi(a,!1),t.lanes=4194304);a.isBackwards?(i.sibling=t.child,t.child=i):(e=a.last,e!==null?e.sibling=i:t.child=i,a.last=i)}if(a.tail!==null)return e=a.tail,a.rendering=e,a.tail=e.sibling,a.renderingStartTime=ut(),e.sibling=null,n=Se.current,ue(Se,l?n&1|2:n&1),K&&fn(t,a.treeForkCount),e;return fe(t),null;case 22:case 23:return st(t),Lu(),a=t.memoizedState!==null,e!==null?e.memoizedState!==null!==a&&(t.flags|=8192):a&&(t.flags|=8192),a?(n&536870912)!==0&&(t.flags&128)===0&&(fe(t),t.subtreeFlags&6&&(t.flags|=8192)):fe(t),n=t.updateQueue,n!==null&&po(t,n.retryQueue),n=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),a=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),a!==n&&(t.flags|=2048),e!==null&&ze(Aa),null;case 24:return n=null,e!==null&&(n=e.memoizedState.cache),t.memoizedState.cache!==n&&(t.flags|=2048),yn(Le),fe(t),null;case 25:return null;case 30:return null}throw Error(k(156,t.tag))}function bx(e,t){switch(Su(t),t.tag){case 1:return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return yn(Le),Dl(),e=t.flags,(e&65536)!==0&&(e&128)===0?(t.flags=e&-65537|128,t):null;case 26:case 27:case 5:return Fo(t),null;case 31:if(t.memoizedState!==null){if(st(t),t.alternate===null)throw Error(k(340));Na()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 13:if(st(t),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(k(340));Na()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return ze(Se),null;case 4:return Dl(),null;case 10:return yn(t.type),null;case 22:case 23:return st(t),Lu(),e!==null&&ze(Aa),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 24:return yn(Le),null;case 25:return null;default:return null}}function P1(e,t){switch(Su(t),t.tag){case 3:yn(Le),Dl();break;case 26:case 27:case 5:Fo(t);break;case 4:Dl();break;case 31:t.memoizedState!==null&&st(t);break;case 13:st(t);break;case 19:ze(Se);break;case 10:yn(t.type);break;case 22:case 23:st(t),Lu(),e!==null&&ze(Aa);break;case 24:yn(Le)}}function pr(e,t){try{var n=t.updateQueue,a=n!==null?n.lastEffect:null;if(a!==null){var l=a.next;n=l;do{if((n.tag&e)===e){a=void 0;var i=n.create,r=n.inst;a=i(),r.destroy=a}n=n.next}while(n!==l)}}catch(s){oe(t,t.return,s)}}function aa(e,t,n){try{var a=t.updateQueue,l=a!==null?a.lastEffect:null;if(l!==null){var i=l.next;a=i;do{if((a.tag&e)===e){var r=a.inst,s=r.destroy;if(s!==void 0){r.destroy=void 0,l=t;var c=n,f=s;try{f()}catch(y){oe(l,c,y)}}}a=a.next}while(a!==i)}}catch(y){oe(t,t.return,y)}}function U1(e){var t=e.updateQueue;if(t!==null){var n=e.stateNode;try{n1(t,n)}catch(a){oe(e,e.return,a)}}}function j1(e,t,n){n.props=za(e.type,e.memoizedProps),n.state=e.memoizedState;try{n.componentWillUnmount()}catch(a){oe(e,t,a)}}function Ii(e,t){try{var n=e.ref;if(n!==null){switch(e.tag){case 26:case 27:case 5:var a=e.stateNode;break;case 30:a=e.stateNode;break;default:a=e.stateNode}typeof n==="function"?e.refCleanup=n(a):n.current=a}}catch(l){oe(e,t,l)}}function Yt(e,t){var n=e.ref,a=e.refCleanup;if(n!==null)if(typeof a==="function")try{a()}catch(l){oe(e,t,l)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof n==="function")try{n(null)}catch(l){oe(e,t,l)}else n.current=null}function Q1(e){var{type:t,memoizedProps:n,stateNode:a}=e;try{e:switch(t){case"button":case"input":case"select":case"textarea":n.autoFocus&&a.focus();break e;case"img":n.src?a.src=n.src:n.srcSet&&(a.srcset=n.srcSet)}}catch(l){oe(e,e.return,l)}}function Wc(e,t,n){try{var a=e.stateNode;Gx(a,e.type,n,t),a[tt]=t}catch(l){oe(e,e.return,l)}}function $1(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&ra(e.type)||e.tag===4}function ed(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||$1(e.return))return null;e=e.return}e.sibling.return=e.return;for(e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&ra(e.type))continue e;if(e.flags&2)continue e;if(e.child===null||e.tag===4)continue e;else e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Vd(e,t,n){var a=e.tag;if(a===5||a===6)e=e.stateNode,t?(n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n).insertBefore(e,t):(t=n.nodeType===9?n.body:n.nodeName==="HTML"?n.ownerDocument.body:n,t.appendChild(e),n=n._reactRootContainer,n!==null&&n!==void 0||t.onclick!==null||(t.onclick=bn));else if(a!==4&&(a===27&&ra(e.type)&&(n=e.stateNode,t=null),e=e.child,e!==null))for(Vd(e,t,n),e=e.sibling;e!==null;)Vd(e,t,n),e=e.sibling}function Xo(e,t,n){var a=e.tag;if(a===5||a===6)e=e.stateNode,t?n.insertBefore(e,t):n.appendChild(e);else if(a!==4&&(a===27&&ra(e.type)&&(n=e.stateNode),e=e.child,e!==null))for(Xo(e,t,n),e=e.sibling;e!==null;)Xo(e,t,n),e=e.sibling}function Z1(e){var{stateNode:t,memoizedProps:n}=e;try{for(var a=e.type,l=t.attributes;l.length;)t.removeAttributeNode(l[0]);He(t,a,n),t[qe]=e,t[tt]=n}catch(i){oe(e,e.return,i)}}var pn=!1,Be=!1,td=!1,zm=typeof WeakSet==="function"?WeakSet:Set,Te=null;function hx(e,t){if(e=e.containerInfo,Jd=os,e=q0(e),hu(e)){if("selectionStart"in e)var n={start:e.selectionStart,end:e.selectionEnd};else e:{n=(n=e.ownerDocument)&&n.defaultView||window;var a=n.getSelection&&n.getSelection();if(a&&a.rangeCount!==0){n=a.anchorNode;var l=a.anchorOffset,i=a.focusNode;a=a.focusOffset;try{n.nodeType,i.nodeType}catch(L){n=null;break e}var r=0,s=-1,c=-1,f=0,y=0,x=e,b=null;t:for(;;){for(var h;;){if(x!==n||l!==0&&x.nodeType!==3||(s=r+l),x!==i||a!==0&&x.nodeType!==3||(c=r+a),x.nodeType===3&&(r+=x.nodeValue.length),(h=x.firstChild)===null)break;b=x,x=h}for(;;){if(x===e)break t;if(b===n&&++f===l&&(s=r),b===i&&++y===a&&(c=r),(h=x.nextSibling)!==null)break;x=b,b=x.parentNode}x=h}n=s===-1||c===-1?null:{start:s,end:c}}else n=null}n=n||{start:0,end:0}}else n=null;Kd={focusedElem:e,selectionRange:n},os=!1;for(Te=t;Te!==null;)if(t=Te,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,Te=e;else for(;Te!==null;){switch(t=Te,i=t.alternate,e=t.flags,t.tag){case 0:if((e&4)!==0&&(e=t.updateQueue,e=e!==null?e.events:null,e!==null))for(n=0;n<e.length;n++)l=e[n],l.ref.impl=l.nextImpl;break;case 11:case 15:break;case 1:if((e&1024)!==0&&i!==null){e=void 0,n=t,l=i.memoizedProps,i=i.memoizedState,a=n.stateNode;try{var C=za(n.type,l);e=a.getSnapshotBeforeUpdate(C,i),a.__reactInternalSnapshotBeforeUpdate=e}catch(L){oe(n,n.return,L)}}break;case 3:if((e&1024)!==0){if(e=t.stateNode.containerInfo,n=e.nodeType,n===9)eu(e);else if(n===1)switch(e.nodeName){case"HEAD":case"HTML":case"BODY":eu(e);break;default:e.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;default:if((e&1024)!==0)throw Error(k(163))}if(e=t.sibling,e!==null){e.return=t.return,Te=e;break}Te=t.return}}function Y1(e,t,n){var a=n.flags;switch(n.tag){case 0:case 11:case 15:dn(e,n),a&4&&pr(5,n);break;case 1:if(dn(e,n),a&4)if(e=n.stateNode,t===null)try{e.componentDidMount()}catch(r){oe(n,n.return,r)}else{var l=za(n.type,t.memoizedProps);t=t.memoizedState;try{e.componentDidUpdate(l,t,e.__reactInternalSnapshotBeforeUpdate)}catch(r){oe(n,n.return,r)}}a&64&&U1(n),a&512&&Ii(n,n.return);break;case 3:if(dn(e,n),a&64&&(e=n.updateQueue,e!==null)){if(t=null,n.child!==null)switch(n.child.tag){case 27:case 5:t=n.child.stateNode;break;case 1:t=n.child.stateNode}try{n1(e,t)}catch(r){oe(n,n.return,r)}}break;case 27:t===null&&a&4&&Z1(n);case 26:case 5:dn(e,n),t===null&&a&4&&Q1(n),a&512&&Ii(n,n.return);break;case 12:dn(e,n);break;case 31:dn(e,n),a&4&&K1(e,n);break;case 13:dn(e,n),a&4&&W1(e,n),a&64&&(e=n.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(n=Bx.bind(null,n),Px(e,n))));break;case 22:if(a=n.memoizedState!==null||pn,!a){t=t!==null&&t.memoizedState!==null||Be,l=pn;var i=Be;pn=a,(Be=t)&&!i?un(e,n,(n.subtreeFlags&8772)!==0):dn(e,n),pn=l,Be=i}break;case 30:break;default:dn(e,n)}}function X1(e){var t=e.alternate;t!==null&&(e.alternate=null,X1(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&du(t)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var he=null,Ke=!1;function cn(e,t,n){for(n=n.child;n!==null;)J1(e,t,n),n=n.sibling}function J1(e,t,n){if(ft&&typeof ft.onCommitFiberUnmount==="function")try{ft.onCommitFiberUnmount(rr,n)}catch(i){}switch(n.tag){case 26:Be||Yt(n,t),cn(e,t,n),n.memoizedState?n.memoizedState.count--:n.stateNode&&(n=n.stateNode,n.parentNode.removeChild(n));break;case 27:Be||Yt(n,t);var a=he,l=Ke;ra(n.type)&&(he=n.stateNode,Ke=!1),cn(e,t,n),Ui(n.stateNode),he=a,Ke=l;break;case 5:Be||Yt(n,t);case 6:if(a=he,l=Ke,he=null,cn(e,t,n),he=a,Ke=l,he!==null)if(Ke)try{(he.nodeType===9?he.body:he.nodeName==="HTML"?he.ownerDocument.body:he).removeChild(n.stateNode)}catch(i){oe(n,t,i)}else try{he.removeChild(n.stateNode)}catch(i){oe(n,t,i)}break;case 18:he!==null&&(Ke?(e=he,Qm(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,n.stateNode),Il(e)):Qm(he,n.stateNode));break;case 4:a=he,l=Ke,he=n.stateNode.containerInfo,Ke=!0,cn(e,t,n),he=a,Ke=l;break;case 0:case 11:case 14:case 15:aa(2,n,t),Be||aa(4,n,t),cn(e,t,n);break;case 1:Be||(Yt(n,t),a=n.stateNode,typeof a.componentWillUnmount==="function"&&j1(n,t,a)),cn(e,t,n);break;case 21:cn(e,t,n);break;case 22:Be=(a=Be)||n.memoizedState!==null,cn(e,t,n),Be=a;break;default:cn(e,t,n)}}function K1(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Il(e)}catch(n){oe(t,t.return,n)}}}function W1(e,t){if(t.memoizedState===null&&(e=t.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Il(e)}catch(n){oe(t,t.return,n)}}function gx(e){switch(e.tag){case 31:case 13:case 19:var t=e.stateNode;return t===null&&(t=e.stateNode=new zm),t;case 22:return e=e.stateNode,t=e._retryCache,t===null&&(t=e._retryCache=new zm),t;default:throw Error(k(435,e.tag))}}function mo(e,t){var n=gx(e);t.forEach(function(a){if(!n.has(a)){n.add(a);var l=Lx.bind(null,e,a);a.then(l,l)}})}function Xe(e,t){var n=t.deletions;if(n!==null)for(var a=0;a<n.length;a++){var l=n[a],i=e,r=t,s=r;e:for(;s!==null;){switch(s.tag){case 27:if(ra(s.type)){he=s.stateNode,Ke=!1;break e}break;case 5:he=s.stateNode,Ke=!1;break e;case 3:case 4:he=s.stateNode.containerInfo,Ke=!0;break e}s=s.return}if(he===null)throw Error(k(160));J1(i,r,l),he=null,Ke=!1,i=l.alternate,i!==null&&(i.return=null),l.return=null}if(t.subtreeFlags&13886)for(t=t.child;t!==null;)eb(t,e),t=t.sibling}var _t=null;function eb(e,t){var n=e.alternate,a=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:Xe(t,e),Je(e),a&4&&(aa(3,e,e.return),pr(3,e),aa(5,e,e.return));break;case 1:Xe(t,e),Je(e),a&512&&(Be||n===null||Yt(n,n.return)),a&64&&pn&&(e=e.updateQueue,e!==null&&(a=e.callbacks,a!==null&&(n=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=n===null?a:n.concat(a))));break;case 26:var l=_t;if(Xe(t,e),Je(e),a&512&&(Be||n===null||Yt(n,n.return)),a&4){var i=n!==null?n.memoizedState:null;if(a=e.memoizedState,n===null)if(a===null)if(e.stateNode===null){e:{a=e.type,n=e.memoizedProps,l=l.ownerDocument||l;t:switch(a){case"title":if(i=l.getElementsByTagName("title")[0],!i||i[cr]||i[qe]||i.namespaceURI==="http://www.w3.org/2000/svg"||i.hasAttribute("itemprop"))i=l.createElement(a),l.head.insertBefore(i,l.querySelector("head > title"));He(i,a,n),i[qe]=e,Re(i),a=i;break e;case"link":var r=Wm("link","href",l).get(a+(n.href||""));if(r){for(var s=0;s<r.length;s++)if(i=r[s],i.getAttribute("href")===(n.href==null||n.href===""?null:n.href)&&i.getAttribute("rel")===(n.rel==null?null:n.rel)&&i.getAttribute("title")===(n.title==null?null:n.title)&&i.getAttribute("crossorigin")===(n.crossOrigin==null?null:n.crossOrigin)){r.splice(s,1);break t}}i=l.createElement(a),He(i,a,n),l.head.appendChild(i);break;case"meta":if(r=Wm("meta","content",l).get(a+(n.content||""))){for(s=0;s<r.length;s++)if(i=r[s],i.getAttribute("content")===(n.content==null?null:""+n.content)&&i.getAttribute("name")===(n.name==null?null:n.name)&&i.getAttribute("property")===(n.property==null?null:n.property)&&i.getAttribute("http-equiv")===(n.httpEquiv==null?null:n.httpEquiv)&&i.getAttribute("charset")===(n.charSet==null?null:n.charSet)){r.splice(s,1);break t}}i=l.createElement(a),He(i,a,n),l.head.appendChild(i);break;default:throw Error(k(468,a))}i[qe]=e,Re(i),a=i}e.stateNode=a}else e0(l,e.type,e.stateNode);else e.stateNode=Km(l,a,e.memoizedProps);else i!==a?(i===null?n.stateNode!==null&&(n=n.stateNode,n.parentNode.removeChild(n)):i.count--,a===null?e0(l,e.type,e.stateNode):Km(l,a,e.memoizedProps)):a===null&&e.stateNode!==null&&Wc(e,e.memoizedProps,n.memoizedProps)}break;case 27:Xe(t,e),Je(e),a&512&&(Be||n===null||Yt(n,n.return)),n!==null&&a&4&&Wc(e,e.memoizedProps,n.memoizedProps);break;case 5:if(Xe(t,e),Je(e),a&512&&(Be||n===null||Yt(n,n.return)),e.flags&32){l=e.stateNode;try{Rl(l,"")}catch(C){oe(e,e.return,C)}}a&4&&e.stateNode!=null&&(l=e.memoizedProps,Wc(e,l,n!==null?n.memoizedProps:l)),a&1024&&(td=!0);break;case 6:if(Xe(t,e),Je(e),a&4){if(e.stateNode===null)throw Error(k(162));a=e.memoizedProps,n=e.stateNode;try{n.nodeValue=a}catch(C){oe(e,e.return,C)}}break;case 3:if(To=null,l=_t,_t=ls(t.containerInfo),Xe(t,e),_t=l,Je(e),a&4&&n!==null&&n.memoizedState.isDehydrated)try{Il(t.containerInfo)}catch(C){oe(e,e.return,C)}td&&(td=!1,tb(e));break;case 4:a=_t,_t=ls(e.stateNode.containerInfo),Xe(t,e),Je(e),_t=a;break;case 12:Xe(t,e),Je(e);break;case 31:Xe(t,e),Je(e),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,mo(e,a)));break;case 13:Xe(t,e),Je(e),e.child.flags&8192&&e.memoizedState!==null!==(n!==null&&n.memoizedState!==null)&&(Ss=ut()),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,mo(e,a)));break;case 22:l=e.memoizedState!==null;var c=n!==null&&n.memoizedState!==null,f=pn,y=Be;if(pn=f||l,Be=y||c,Xe(t,e),Be=y,pn=f,Je(e),a&8192)e:for(t=e.stateNode,t._visibility=l?t._visibility&-2:t._visibility|1,l&&(n===null||c||pn||Be||Sa(e)),n=null,t=e;;){if(t.tag===5||t.tag===26){if(n===null){c=n=t;try{if(i=c.stateNode,l)r=i.style,typeof r.setProperty==="function"?r.setProperty("display","none","important"):r.display="none";else{s=c.stateNode;var x=c.memoizedProps.style,b=x!==void 0&&x!==null&&x.hasOwnProperty("display")?x.display:null;s.style.display=b==null||typeof b==="boolean"?"":(""+b).trim()}}catch(C){oe(c,c.return,C)}}}else if(t.tag===6){if(n===null){c=t;try{c.stateNode.nodeValue=l?"":c.memoizedProps}catch(C){oe(c,c.return,C)}}}else if(t.tag===18){if(n===null){c=t;try{var h=c.stateNode;l?$m(h,!0):$m(c.stateNode,!1)}catch(C){oe(c,c.return,C)}}}else if((t.tag!==22&&t.tag!==23||t.memoizedState===null||t===e)&&t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break e;for(;t.sibling===null;){if(t.return===null||t.return===e)break e;n===t&&(n=null),t=t.return}n===t&&(n=null),t.sibling.return=t.return,t=t.sibling}a&4&&(a=e.updateQueue,a!==null&&(n=a.retryQueue,n!==null&&(a.retryQueue=null,mo(e,n))));break;case 19:Xe(t,e),Je(e),a&4&&(a=e.updateQueue,a!==null&&(e.updateQueue=null,mo(e,a)));break;case 30:break;case 21:break;default:Xe(t,e),Je(e)}}function Je(e){var t=e.flags;if(t&2){try{for(var n,a=e.return;a!==null;){if($1(a)){n=a;break}a=a.return}if(n==null)throw Error(k(160));switch(n.tag){case 27:var l=n.stateNode,i=ed(e);Xo(e,i,l);break;case 5:var r=n.stateNode;n.flags&32&&(Rl(r,""),n.flags&=-33);var s=ed(e);Xo(e,s,r);break;case 3:case 4:var c=n.stateNode.containerInfo,f=ed(e);Vd(e,f,c);break;default:throw Error(k(161))}}catch(y){oe(e,e.return,y)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function tb(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var t=e;tb(t),t.tag===5&&t.flags&1024&&t.stateNode.reset(),e=e.sibling}}function dn(e,t){if(t.subtreeFlags&8772)for(t=t.child;t!==null;)Y1(e,t.alternate,t),t=t.sibling}function Sa(e){for(e=e.child;e!==null;){var t=e;switch(t.tag){case 0:case 11:case 14:case 15:aa(4,t,t.return),Sa(t);break;case 1:Yt(t,t.return);var n=t.stateNode;typeof n.componentWillUnmount==="function"&&j1(t,t.return,n),Sa(t);break;case 27:Ui(t.stateNode);case 26:case 5:Yt(t,t.return),Sa(t);break;case 22:t.memoizedState===null&&Sa(t);break;case 30:Sa(t);break;default:Sa(t)}e=e.sibling}}function un(e,t,n){n=n&&(t.subtreeFlags&8772)!==0;for(t=t.child;t!==null;){var a=t.alternate,l=e,i=t,r=i.flags;switch(i.tag){case 0:case 11:case 15:un(l,i,n),pr(4,i);break;case 1:if(un(l,i,n),a=i,l=a.stateNode,typeof l.componentDidMount==="function")try{l.componentDidMount()}catch(f){oe(a,a.return,f)}if(a=i,l=a.updateQueue,l!==null){var s=a.stateNode;try{var c=l.shared.hiddenCallbacks;if(c!==null)for(l.shared.hiddenCallbacks=null,l=0;l<c.length;l++)t1(c[l],s)}catch(f){oe(a,a.return,f)}}n&&r&64&&U1(i),Ii(i,i.return);break;case 27:Z1(i);case 26:case 5:un(l,i,n),n&&a===null&&r&4&&Q1(i),Ii(i,i.return);break;case 12:un(l,i,n);break;case 31:un(l,i,n),n&&r&4&&K1(l,i);break;case 13:un(l,i,n),n&&r&4&&W1(l,i);break;case 22:i.memoizedState===null&&un(l,i,n),Ii(i,i.return);break;case 30:break;default:un(l,i,n)}t=t.sibling}}function Vu(e,t){var n=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(n=e.memoizedState.cachePool.pool),e=null,t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(e=t.memoizedState.cachePool.pool),e!==n&&(e!=null&&e.refCount++,n!=null&&ur(n))}function Pu(e,t){e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&ur(e))}function qt(e,t,n,a){if(t.subtreeFlags&10256)for(t=t.child;t!==null;)nb(e,t,n,a),t=t.sibling}function nb(e,t,n,a){var l=t.flags;switch(t.tag){case 0:case 11:case 15:qt(e,t,n,a),l&2048&&pr(9,t);break;case 1:qt(e,t,n,a);break;case 3:qt(e,t,n,a),l&2048&&(e=null,t.alternate!==null&&(e=t.alternate.memoizedState.cache),t=t.memoizedState.cache,t!==e&&(t.refCount++,e!=null&&ur(e)));break;case 12:if(l&2048){qt(e,t,n,a),e=t.stateNode;try{var i=t.memoizedProps,r=i.id,s=i.onPostCommit;typeof s==="function"&&s(r,t.alternate===null?"mount":"update",e.passiveEffectDuration,-0)}catch(c){oe(t,t.return,c)}}else qt(e,t,n,a);break;case 31:qt(e,t,n,a);break;case 13:qt(e,t,n,a);break;case 23:break;case 22:i=t.stateNode,r=t.alternate,t.memoizedState!==null?i._visibility&2?qt(e,t,n,a):Hi(e,t):i._visibility&2?qt(e,t,n,a):(i._visibility|=2,sl(e,t,n,a,(t.subtreeFlags&10256)!==0||!1)),l&2048&&Vu(r,t);break;case 24:qt(e,t,n,a),l&2048&&Pu(t.alternate,t);break;default:qt(e,t,n,a)}}function sl(e,t,n,a,l){l=l&&((t.subtreeFlags&10256)!==0||!1);for(t=t.child;t!==null;){var i=e,r=t,s=n,c=a,f=r.flags;switch(r.tag){case 0:case 11:case 15:sl(i,r,s,c,l),pr(8,r);break;case 23:break;case 22:var y=r.stateNode;r.memoizedState!==null?y._visibility&2?sl(i,r,s,c,l):Hi(i,r):(y._visibility|=2,sl(i,r,s,c,l)),l&&f&2048&&Vu(r.alternate,r);break;case 24:sl(i,r,s,c,l),l&&f&2048&&Pu(r.alternate,r);break;default:sl(i,r,s,c,l)}t=t.sibling}}function Hi(e,t){if(t.subtreeFlags&10256)for(t=t.child;t!==null;){var n=e,a=t,l=a.flags;switch(a.tag){case 22:Hi(n,a),l&2048&&Vu(a.alternate,a);break;case 24:Hi(n,a),l&2048&&Pu(a.alternate,a);break;default:Hi(n,a)}t=t.sibling}}var Ni=8192;function ol(e,t,n){if(e.subtreeFlags&Ni)for(e=e.child;e!==null;)ab(e,t,n),e=e.sibling}function ab(e,t,n){switch(e.tag){case 26:ol(e,t,n),e.flags&Ni&&e.memoizedState!==null&&t2(n,_t,e.memoizedState,e.memoizedProps);break;case 5:ol(e,t,n);break;case 3:case 4:var a=_t;_t=ls(e.stateNode.containerInfo),ol(e,t,n),_t=a;break;case 22:e.memoizedState===null&&(a=e.alternate,a!==null&&a.memoizedState!==null?(a=Ni,Ni=16777216,ol(e,t,n),Ni=a):ol(e,t,n));break;default:ol(e,t,n)}}function lb(e){var t=e.alternate;if(t!==null&&(e=t.child,e!==null)){t.child=null;do t=e.sibling,e.sibling=null,e=t;while(e!==null)}}function Si(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Te=a,rb(a,e)}lb(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)ib(e),e=e.sibling}function ib(e){switch(e.tag){case 0:case 11:case 15:Si(e),e.flags&2048&&aa(9,e,e.return);break;case 3:Si(e);break;case 12:Si(e);break;case 22:var t=e.stateNode;e.memoizedState!==null&&t._visibility&2&&(e.return===null||e.return.tag!==13)?(t._visibility&=-3,No(e)):Si(e);break;default:Si(e)}}function No(e){var t=e.deletions;if((e.flags&16)!==0){if(t!==null)for(var n=0;n<t.length;n++){var a=t[n];Te=a,rb(a,e)}lb(e)}for(e=e.child;e!==null;){switch(t=e,t.tag){case 0:case 11:case 15:aa(8,t,t.return),No(t);break;case 22:n=t.stateNode,n._visibility&2&&(n._visibility&=-3,No(t));break;default:No(t)}e=e.sibling}}function rb(e,t){for(;Te!==null;){var n=Te;switch(n.tag){case 0:case 11:case 15:aa(8,n,t);break;case 23:case 22:if(n.memoizedState!==null&&n.memoizedState.cachePool!==null){var a=n.memoizedState.cachePool.pool;a!=null&&a.refCount++}break;case 24:ur(n.memoizedState.cache)}if(a=n.child,a!==null)a.return=n,Te=a;else e:for(n=e;Te!==null;){a=Te;var l=a.sibling,i=a.return;if(X1(a),a===n){Te=null;break e}if(l!==null){l.return=i,Te=l;break e}Te=i}}}var yx={getCacheForType:function(e){var t=Ie(Le),n=t.data.get(e);return n===void 0&&(n=e(),t.data.set(e,n)),n},cacheSignal:function(){return Ie(Le).controller.signal}},xx=typeof WeakMap==="function"?WeakMap:Map,ne=0,de=null,Y=null,X=0,re=0,ot=null,jn=!1,Ul=!1,Uu=!1,An=0,ve=0,la=0,Ca=0,ju=0,dt=0,Fl=0,Vi=null,We=null,Pd=!1,Ss=0,ob=0,Jo=1/0,Ko=null,Xn=null,Ce=0,Jn=null,Ml=null,xn=0,Ud=0,jd=null,sb=null,Pi=0,Qd=null;function Dt(){return(ne&2)!==0&&X!==0?X&-X:H.T!==null?$u():v0()}function cb(){if(dt===0)if((X&536870912)===0||K){var e=io;io<<=1,(io&3932160)===0&&(io=262144),dt=e}else dt=536870912;return e=bt.current,e!==null&&(e.flags|=32),dt}function et(e,t,n){if(e===de&&(re===2||re===9)||e.cancelPendingCommit!==null)ql(e,0),Qn(e,X,dt,!1);if(ds(e,n),(ne&2)===0||e!==de)e===de&&((ne&2)===0&&(Ca|=n),ve===4&&Qn(e,X,dt,!1)),Bn(e)}function db(e,t,n){if((ne&6)!==0)throw Error(k(327));var a=!n&&(t&127)===0&&(t&e.expiredLanes)===0||or(e,t),l=a?wx(e,t):nd(e,t,!0),i=a;do{if(l===0){Ul&&!a&&Qn(e,t,0,!1);break}else{if(n=e.current.alternate,i&&!vx(n)){l=nd(e,t,!1),i=!1;continue}if(l===2){if(i=t,e.errorRecoveryDisabledLanes&i)var r=0;else r=e.pendingLanes&-536870913,r=r!==0?r:r&536870912?536870912:0;if(r!==0){t=r;e:{var s=e;l=Vi;var c=s.current.memoizedState.isDehydrated;if(c&&(ql(s,r).flags|=256),r=nd(s,r,!1),r!==2){if(Uu&&!c){s.errorRecoveryDisabledLanes|=i,Ca|=i,l=4;break e}i=We,We=l,i!==null&&(We===null?We=i:We.push.apply(We,i))}l=r}if(i=!1,l!==2)continue}}if(l===1){ql(e,0),Qn(e,t,0,!0);break}e:{switch(a=e,i=l,i){case 0:case 1:throw Error(k(345));case 4:if((t&4194048)!==t)break;case 6:Qn(a,t,dt,!jn);break e;case 2:We=null;break;case 3:case 5:break;default:throw Error(k(329))}if((t&62914560)===t&&(l=Ss+300-ut(),10<l)){if(Qn(a,t,dt,!jn),cs(a,0,!0)!==0)break e;xn=t,a.timeoutHandle=Tb(Om.bind(null,a,n,We,Ko,Pd,t,dt,Ca,Fl,jn,i,"Throttled",-0,0),l);break e}Om(a,n,We,Ko,Pd,t,dt,Ca,Fl,jn,i,null,-0,0)}}break}while(1);Bn(e)}function Om(e,t,n,a,l,i,r,s,c,f,y,x,b,h){if(e.timeoutHandle=-1,x=t.subtreeFlags,x&8192||(x&16785408)===16785408){x={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:bn},ab(t,i,x);var C=(i&62914560)===i?Ss-ut():(i&4194048)===i?ob-ut():0;if(C=n2(x,C),C!==null){xn=i,e.cancelPendingCommit=C(Fm.bind(null,e,t,i,n,a,l,r,s,c,y,x,null,b,h)),Qn(e,i,r,!f);return}}Fm(e,t,i,n,a,l,r,s,c)}function vx(e){for(var t=e;;){var n=t.tag;if((n===0||n===11||n===15)&&t.flags&16384&&(n=t.updateQueue,n!==null&&(n=n.stores,n!==null)))for(var a=0;a<n.length;a++){var l=n[a],i=l.getSnapshot;l=l.value;try{if(!mt(i(),l))return!1}catch(r){return!1}}if(n=t.child,t.subtreeFlags&16384&&n!==null)n.return=t,t=n;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Qn(e,t,n,a){t&=~ju,t&=~Ca,e.suspendedLanes|=t,e.pingedLanes&=~t,a&&(e.warmLanes|=t),a=e.expirationTimes;for(var l=t;0<l;){var i=31-pt(l),r=1<<i;a[i]=-1,l&=~r}n!==0&&h0(e,n,t)}function ws(){return(ne&6)===0?(mr(0,!1),!1):!0}function Qu(){if(Y!==null){if(re===0)var e=Y.return;else e=Y,hn=qa=null,Tu(e),El=null,Ji=0,e=Y;for(;e!==null;)P1(e.alternate,e),e=e.return;Y=null}}function ql(e,t){var n=e.timeoutHandle;n!==-1&&(e.timeoutHandle=-1,qx(n)),n=e.cancelPendingCommit,n!==null&&(e.cancelPendingCommit=null,n()),xn=0,Qu(),de=e,Y=n=gn(e.current,null),X=t,re=0,ot=null,jn=!1,Ul=or(e,t),Uu=!1,Fl=dt=ju=Ca=la=ve=0,We=Vi=null,Pd=!1,(t&8)!==0&&(t|=t&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=t;0<a;){var l=31-pt(a),i=1<<l;t|=e[l],a&=~i}return An=t,ms(),n}function ub(e,t){j=null,H.H=Wi,t===Pl||t===hs?(t=fm(),re=3):t===Au?(t=fm(),re=4):re=t===Iu?8:t!==null&&typeof t==="object"&&typeof t.then==="function"?6:1,ot=t,Y===null&&(ve=1,Zo(e,Et(t,e.current)))}function fb(){var e=bt.current;return e===null?!0:(X&4194048)===X?Nt===null?!0:!1:(X&62914560)===X||(X&536870912)!==0?e===Nt:!1}function pb(){var e=H.H;return H.H=Wi,e===null?Wi:e}function mb(){var e=H.A;return H.A=yx,e}function Wo(){ve=4,jn||(X&4194048)!==X&&bt.current!==null||(Ul=!0),(la&134217727)===0&&(Ca&134217727)===0||de===null||Qn(de,X,dt,!1)}function nd(e,t,n){var a=ne;ne|=2;var l=pb(),i=mb();if(de!==e||X!==t)Ko=null,ql(e,t);t=!1;var r=ve;e:do try{if(re!==0&&Y!==null){var s=Y,c=ot;switch(re){case 8:Qu(),r=6;break e;case 3:case 2:case 9:case 6:bt.current===null&&(t=!0);var f=re;if(re=0,ot=null,wl(e,s,c,f),n&&Ul){r=0;break e}break;default:f=re,re=0,ot=null,wl(e,s,c,f)}}Sx(),r=ve;break}catch(y){ub(e,y)}while(1);return t&&e.shellSuspendCounter++,hn=qa=null,ne=a,H.H=l,H.A=i,Y===null&&(de=null,X=0,ms()),r}function Sx(){for(;Y!==null;)bb(Y)}function wx(e,t){var n=ne;ne|=2;var a=pb(),l=mb();de!==e||X!==t?(Ko=null,Jo=ut()+500,ql(e,t)):Ul=or(e,t);e:do try{if(re!==0&&Y!==null){t=Y;var i=ot;t:switch(re){case 1:re=0,ot=null,wl(e,t,i,1);break;case 2:case 9:if(um(i)){re=0,ot=null,Gm(t);break}t=function(){re!==2&&re!==9||de!==e||(re=7),Bn(e)},i.then(t,t);break e;case 3:re=7;break e;case 4:re=5;break e;case 7:um(i)?(re=0,ot=null,Gm(t)):(re=0,ot=null,wl(e,t,i,7));break;case 5:var r=null;switch(Y.tag){case 26:r=Y.memoizedState;case 5:case 27:var s=Y;if(r?Fb(r):s.stateNode.complete){re=0,ot=null;var c=s.sibling;if(c!==null)Y=c;else{var f=s.return;f!==null?(Y=f,ks(f)):Y=null}break t}}re=0,ot=null,wl(e,t,i,5);break;case 6:re=0,ot=null,wl(e,t,i,6);break;case 8:Qu(),ve=6;break e;default:throw Error(k(462))}}kx();break}catch(y){ub(e,y)}while(1);if(hn=qa=null,H.H=a,H.A=l,ne=n,Y!==null)return 0;return de=null,X=0,ms(),ve}function kx(){for(;Y!==null&&!Pg();)bb(Y)}function bb(e){var t=V1(e.alternate,e,An);e.memoizedProps=e.pendingProps,t===null?ks(e):Y=t}function Gm(e){var t=e,n=t.alternate;switch(t.tag){case 15:case 0:t=Cm(n,t,t.pendingProps,t.type,void 0,X);break;case 11:t=Cm(n,t,t.pendingProps,t.type.render,t.ref,X);break;case 5:Tu(t);default:P1(n,t),t=Y=Q0(t,An),t=V1(n,t,An)}e.memoizedProps=e.pendingProps,t===null?ks(e):Y=t}function wl(e,t,n,a){hn=qa=null,Tu(t),El=null,Ji=0;var l=t.return;try{if(ux(e,l,t,n,X)){ve=1,Zo(e,Et(n,e.current)),Y=null;return}}catch(i){if(l!==null)throw Y=l,i;ve=1,Zo(e,Et(n,e.current)),Y=null;return}if(t.flags&32768){if(K||a===1)e=!0;else if(Ul||(X&536870912)!==0)e=!1;else if(jn=e=!0,a===2||a===9||a===3||a===6)a=bt.current,a!==null&&a.tag===13&&(a.flags|=16384);hb(t,e)}else ks(t)}function ks(e){var t=e;do{if((t.flags&32768)!==0){hb(t,jn);return}e=t.return;var n=mx(t.alternate,t,An);if(n!==null){Y=n;return}if(t=t.sibling,t!==null){Y=t;return}Y=t=e}while(t!==null);ve===0&&(ve=5)}function hb(e,t){do{var n=bx(e.alternate,e);if(n!==null){n.flags&=32767,Y=n;return}if(n=e.return,n!==null&&(n.flags|=32768,n.subtreeFlags=0,n.deletions=null),!t&&(e=e.sibling,e!==null)){Y=e;return}Y=e=n}while(e!==null);ve=6,Y=null}function Fm(e,t,n,a,l,i,r,s,c){e.cancelPendingCommit=null;do As();while(Ce!==0);if((ne&6)!==0)throw Error(k(327));if(t!==null){if(t===e.current)throw Error(k(177));if(i=t.lanes|t.childLanes,i|=gu,Wg(e,n,i,r,s,c),e===de&&(Y=de=null,X=0),Ml=t,Jn=e,xn=n,Ud=i,jd=l,sb=a,(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?(e.callbackNode=null,e.callbackPriority=0,Ex(Mo,function(){return Sb(),null})):(e.callbackNode=null,e.callbackPriority=0),a=(t.flags&13878)!==0,(t.subtreeFlags&13878)!==0||a){a=H.T,H.T=null,l=ae.p,ae.p=2,r=ne,ne|=4;try{hx(e,t,n)}finally{ne=r,ae.p=l,H.T=a}}Ce=1,gb(),yb(),xb()}}function gb(){if(Ce===1){Ce=0;var e=Jn,t=Ml,n=(t.flags&13878)!==0;if((t.subtreeFlags&13878)!==0||n){n=H.T,H.T=null;var a=ae.p;ae.p=2;var l=ne;ne|=4;try{eb(t,e);var i=Kd,r=q0(e.containerInfo),{focusedElem:s,selectionRange:c}=i;if(r!==s&&s&&s.ownerDocument&&M0(s.ownerDocument.documentElement,s)){if(c!==null&&hu(s)){var{start:f,end:y}=c;if(y===void 0&&(y=f),"selectionStart"in s)s.selectionStart=f,s.selectionEnd=Math.min(y,s.value.length);else{var x=s.ownerDocument||document,b=x&&x.defaultView||window;if(b.getSelection){var h=b.getSelection(),C=s.textContent.length,L=Math.min(c.start,C),N=c.end===void 0?L:Math.min(c.end,C);!h.extend&&L>N&&(r=N,N=L,L=r);var m=lm(s,L),p=lm(s,N);if(m&&p&&(h.rangeCount!==1||h.anchorNode!==m.node||h.anchorOffset!==m.offset||h.focusNode!==p.node||h.focusOffset!==p.offset)){var g=x.createRange();g.setStart(m.node,m.offset),h.removeAllRanges(),L>N?(h.addRange(g),h.extend(p.node,p.offset)):(g.setEnd(p.node,p.offset),h.addRange(g))}}}}x=[];for(h=s;h=h.parentNode;)h.nodeType===1&&x.push({element:h,left:h.scrollLeft,top:h.scrollTop});typeof s.focus==="function"&&s.focus();for(s=0;s<x.length;s++){var S=x[s];S.element.scrollLeft=S.left,S.element.scrollTop=S.top}}os=!!Jd,Kd=Jd=null}finally{ne=l,ae.p=a,H.T=n}}e.current=t,Ce=2}}function yb(){if(Ce===2){Ce=0;var e=Jn,t=Ml,n=(t.flags&8772)!==0;if((t.subtreeFlags&8772)!==0||n){n=H.T,H.T=null;var a=ae.p;ae.p=2;var l=ne;ne|=4;try{Y1(e,t.alternate,t)}finally{ne=l,ae.p=a,H.T=n}}Ce=3}}function xb(){if(Ce===4||Ce===3){Ce=0,Ug();var e=Jn,t=Ml,n=xn,a=sb;(t.subtreeFlags&10256)!==0||(t.flags&10256)!==0?Ce=5:(Ce=0,Ml=Jn=null,vb(e,e.pendingLanes));var l=e.pendingLanes;if(l===0&&(Xn=null),cu(n),t=t.stateNode,ft&&typeof ft.onCommitFiberRoot==="function")try{ft.onCommitFiberRoot(rr,t,void 0,(t.current.flags&128)===128)}catch(c){}if(a!==null){t=H.T,l=ae.p,ae.p=2,H.T=null;try{for(var i=e.onRecoverableError,r=0;r<a.length;r++){var s=a[r];i(s.value,{componentStack:s.stack})}}finally{H.T=t,ae.p=l}}(xn&3)!==0&&As(),Bn(e),l=e.pendingLanes,(n&261930)!==0&&(l&42)!==0?e===Qd?Pi++:(Pi=0,Qd=e):Pi=0,mr(0,!1)}}function vb(e,t){(e.pooledCacheLanes&=t)===0&&(t=e.pooledCache,t!=null&&(e.pooledCache=null,ur(t)))}function As(){return gb(),yb(),xb(),Sb()}function Sb(){if(Ce!==5)return!1;var e=Jn,t=Ud;Ud=0;var n=cu(xn),a=H.T,l=ae.p;try{ae.p=32>n?32:n,H.T=null,n=jd,jd=null;var i=Jn,r=xn;if(Ce=0,Ml=Jn=null,xn=0,(ne&6)!==0)throw Error(k(331));var s=ne;if(ne|=4,ib(i.current),nb(i,i.current,r,n),ne=s,mr(0,!1),ft&&typeof ft.onPostCommitFiberRoot==="function")try{ft.onPostCommitFiberRoot(rr,i)}catch(c){}return!0}finally{ae.p=l,H.T=a,vb(e,t)}}function Mm(e,t,n){t=Et(n,t),t=_d(e.stateNode,t,2),e=Ea(e,t,2),e!==null&&(ds(e,2),Bn(e))}function oe(e,t,n){if(e.tag===3)Mm(e,e,n);else for(;t!==null;){if(t.tag===3){Mm(t,e,n);break}else if(t.tag===1){var a=t.stateNode;if(typeof t.type.getDerivedStateFromError==="function"||typeof a.componentDidCatch==="function"&&(Xn===null||!Xn.has(a))){e=Et(n,e),n=F1(2),a=Ea(t,n,2),a!==null&&(M1(n,a,t,e),ds(a,2),Bn(a));break}}t=t.return}}function ad(e,t,n){var a=e.pingCache;if(a===null){a=e.pingCache=new xx;var l=new Set;a.set(t,l)}else l=a.get(t),l===void 0&&(l=new Set,a.set(t,l));l.has(n)||(Uu=!0,l.add(n),e=Ax.bind(null,e,t,n),t.then(e,e))}function Ax(e,t,n){var a=e.pingCache;a!==null&&a.delete(t),e.pingedLanes|=e.suspendedLanes&n,e.warmLanes&=~n,de===e&&(X&n)===n&&(ve===4||ve===3&&(X&62914560)===X&&300>ut()-Ss?(ne&2)===0&&ql(e,0):ju|=n,Fl===X&&(Fl=0)),Bn(e)}function wb(e,t){t===0&&(t=b0()),e=Ma(e,t),e!==null&&(ds(e,t),Bn(e))}function Bx(e){var t=e.memoizedState,n=0;t!==null&&(n=t.retryLane),wb(e,n)}function Lx(e,t){var n=0;switch(e.tag){case 31:case 13:var{stateNode:a,memoizedState:l}=e;l!==null&&(n=l.retryLane);break;case 19:a=e.stateNode;break;case 22:a=e.stateNode._retryCache;break;default:throw Error(k(314))}a!==null&&a.delete(t),wb(e,n)}function Ex(e,t){return su(e,t)}var es=null,cl=null,$d=!1,ts=!1,ld=!1,$n=0;function Bn(e){e!==cl&&e.next===null&&(cl===null?es=cl=e:cl=cl.next=e),ts=!0,$d||($d=!0,Nx())}function mr(e,t){if(!ld&&ts){ld=!0;do{var n=!1;for(var a=es;a!==null;){if(!t)if(e!==0){var l=a.pendingLanes;if(l===0)var i=0;else{var r=a.suspendedLanes,s=a.pingedLanes;i=(1<<31-pt(42|e)+1)-1,i&=l&~(r&~s),i=i&201326741?i&201326741|1:i?i|2:0}i!==0&&(n=!0,qm(a,i))}else i=X,i=cs(a,a===de?i:0,a.cancelPendingCommit!==null||a.timeoutHandle!==-1),(i&3)===0||or(a,i)||(n=!0,qm(a,i));a=a.next}}while(n);ld=!1}}function Cx(){kb()}function kb(){ts=$d=!1;var e=0;$n!==0&&Mx()&&(e=$n);for(var t=ut(),n=null,a=es;a!==null;){var l=a.next,i=Ab(a,t);if(i===0)a.next=null,n===null?es=l:n.next=l,l===null&&(cl=n);else if(n=a,e!==0||(i&3)!==0)ts=!0;a=l}Ce!==0&&Ce!==5||mr(e,!1),$n!==0&&($n=0)}function Ab(e,t){for(var{suspendedLanes:n,pingedLanes:a,expirationTimes:l}=e,i=e.pendingLanes&-62914561;0<i;){var r=31-pt(i),s=1<<r,c=l[r];if(c===-1){if((s&n)===0||(s&a)!==0)l[r]=Kg(s,t)}else c<=t&&(e.expiredLanes|=s);i&=~s}if(t=de,n=X,n=cs(e,e===t?n:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a=e.callbackNode,n===0||e===t&&(re===2||re===9)||e.cancelPendingCommit!==null)return a!==null&&a!==null&&Oc(a),e.callbackNode=null,e.callbackPriority=0;if((n&3)===0||or(e,n)){if(t=n&-n,t===e.callbackPriority)return t;switch(a!==null&&Oc(a),cu(n)){case 2:case 8:n=p0;break;case 32:n=Mo;break;case 268435456:n=m0;break;default:n=Mo}return a=Bb.bind(null,e),n=su(n,a),e.callbackPriority=t,e.callbackNode=n,t}return a!==null&&a!==null&&Oc(a),e.callbackPriority=2,e.callbackNode=null,2}function Bb(e,t){if(Ce!==0&&Ce!==5)return e.callbackNode=null,e.callbackPriority=0,null;var n=e.callbackNode;if(As()&&e.callbackNode!==n)return null;var a=X;if(a=cs(e,e===de?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),a===0)return null;return db(e,a,t),Ab(e,ut()),e.callbackNode!=null&&e.callbackNode===n?Bb.bind(null,e):null}function qm(e,t){if(As())return null;db(e,t,!0)}function Nx(){_x(function(){(ne&6)!==0?su(f0,Cx):kb()})}function $u(){if($n===0){var e=zl;e===0&&(e=lo,lo<<=1,(lo&261888)===0&&(lo=256)),$n=e}return $n}function _m(e){return e==null||typeof e==="symbol"||typeof e==="boolean"?null:typeof e==="function"?e:xo(""+e)}function Im(e,t){var n=t.ownerDocument.createElement("input");return n.name=t.name,n.value=t.value,e.id&&n.setAttribute("form",e.id),t.parentNode.insertBefore(n,t),e=new FormData(e),n.parentNode.removeChild(n),e}function Dx(e,t,n,a,l){if(t==="submit"&&n&&n.stateNode===l){var i=_m((l[tt]||null).action),r=a.submitter;r&&(t=(t=r[tt]||null)?_m(t.formAction):r.getAttribute("formAction"),t!==null&&(i=t,r=null));var s=new us("action","action",null,a,l);e.push({event:s,listeners:[{instance:null,listener:function(){if(a.defaultPrevented){if($n!==0){var c=r?Im(l,r):new FormData(l);Md(n,{pending:!0,data:c,method:l.method,action:i},null,c)}}else typeof i==="function"&&(s.preventDefault(),c=r?Im(l,r):new FormData(l),Md(n,{pending:!0,data:c,method:l.method,action:i},i,c))},currentTarget:l}]})}}for(Di=0;Di<Bd.length;Di++)Ti=Bd[Di],Zd=Ti.toLowerCase(),Yd=Ti[0].toUpperCase()+Ti.slice(1),It(Zd,"on"+Yd);var Ti,Zd,Yd,Di;It(I0,"onAnimationEnd");It(H0,"onAnimationIteration");It(V0,"onAnimationStart");It("dblclick","onDoubleClick");It("focusin","onFocus");It("focusout","onBlur");It(jy,"onTransitionRun");It(Qy,"onTransitionStart");It($y,"onTransitionCancel");It(P0,"onTransitionEnd");Tl("onMouseEnter",["mouseout","mouseover"]);Tl("onMouseLeave",["mouseout","mouseover"]);Tl("onPointerEnter",["pointerout","pointerover"]);Tl("onPointerLeave",["pointerout","pointerover"]);Oa("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));Oa("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));Oa("onBeforeInput",["compositionend","keypress","textInput","paste"]);Oa("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));Oa("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));Oa("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var er="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),Tx=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(er));function Lb(e,t){t=(t&4)!==0;for(var n=0;n<e.length;n++){var a=e[n],l=a.event;a=a.listeners;e:{var i=void 0;if(t)for(var r=a.length-1;0<=r;r--){var s=a[r],c=s.instance,f=s.currentTarget;if(s=s.listener,c!==i&&l.isPropagationStopped())break e;i=s,l.currentTarget=f;try{i(l)}catch(y){_o(y)}l.currentTarget=null,i=c}else for(r=0;r<a.length;r++){if(s=a[r],c=s.instance,f=s.currentTarget,s=s.listener,c!==i&&l.isPropagationStopped())break e;i=s,l.currentTarget=f;try{i(l)}catch(y){_o(y)}l.currentTarget=null,i=c}}}}function Z(e,t){var n=t[gd];n===void 0&&(n=t[gd]=new Set);var a=e+"__bubble";n.has(a)||(Cb(t,e,2,!1),n.add(a))}function id(e,t,n){var a=0;t&&(a|=4),Cb(n,e,a,t)}var bo="_reactListening"+Math.random().toString(36).slice(2);function Eb(e){if(!e[bo]){e[bo]=!0,S0.forEach(function(n){n!=="selectionchange"&&(Tx.has(n)||id(n,!1,e),id(n,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[bo]||(t[bo]=!0,id("selectionchange",!1,t))}}function Cb(e,t,n,a){switch(_b(t)){case 2:var l=o2;break;case 8:l=s2;break;default:l=Ju}n=l.bind(null,t,n,e),l=void 0,!wd||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(l=!0),a?l!==void 0?e.addEventListener(t,n,{capture:!0,passive:l}):e.addEventListener(t,n,!0):l!==void 0?e.addEventListener(t,n,{passive:l}):e.addEventListener(t,n,!1)}function rd(e,t,n,a,l){var i=a;if((t&1)===0&&(t&2)===0&&a!==null)e:for(;;){if(a===null)return;var r=a.tag;if(r===3||r===4){var s=a.stateNode.containerInfo;if(s===l)break;if(r===4)for(r=a.return;r!==null;){var c=r.tag;if((c===3||c===4)&&r.stateNode.containerInfo===l)return;r=r.return}for(;s!==null;){if(r=pl(s),r===null)return;if(c=r.tag,c===5||c===6||c===26||c===27){a=i=r;continue e}s=s.parentNode}}a=a.return}N0(function(){var f=i,y=fu(n),x=[];e:{var b=U0.get(e);if(b!==void 0){var h=us,C=e;switch(e){case"keypress":if(So(n)===0)break e;case"keydown":case"keyup":h=ky;break;case"focusin":C="focus",h=_c;break;case"focusout":C="blur",h=_c;break;case"beforeblur":case"afterblur":h=_c;break;case"click":if(n.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":h=Yp;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":h=uy;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":h=Ly;break;case I0:case H0:case V0:h=my;break;case P0:h=Cy;break;case"scroll":case"scrollend":h=cy;break;case"wheel":h=Dy;break;case"copy":case"cut":case"paste":h=hy;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":h=Jp;break;case"toggle":case"beforetoggle":h=Ry}var L=(t&4)!==0,N=!L&&(e==="scroll"||e==="scrollend"),m=L?b!==null?b+"Capture":null:b;L=[];for(var p=f,g;p!==null;){var S=p;if(g=S.stateNode,S=S.tag,S!==5&&S!==26&&S!==27||g===null||m===null||(S=Qi(p,m),S!=null&&L.push(tr(p,S,g))),N)break;p=p.return}0<L.length&&(b=new h(b,C,null,n,y),x.push({event:b,listeners:L}))}}if((t&7)===0){e:{if(b=e==="mouseover"||e==="pointerover",h=e==="mouseout"||e==="pointerout",b&&n!==Sd&&(C=n.relatedTarget||n.fromElement)&&(pl(C)||C[sr]))break e;if(h||b){if(b=y.window===y?y:(b=y.ownerDocument)?b.defaultView||b.parentWindow:window,h){if(C=n.relatedTarget||n.toElement,h=f,C=C?pl(C):null,C!==null&&(N=ir(C),L=C.tag,C!==N||L!==5&&L!==27&&L!==6))C=null}else h=null,C=f;if(h!==C){if(L=Yp,S="onMouseLeave",m="onMouseEnter",p="mouse",e==="pointerout"||e==="pointerover")L=Jp,S="onPointerLeave",m="onPointerEnter",p="pointer";if(N=h==null?b:Bi(h),g=C==null?b:Bi(C),b=new L(S,p+"leave",h,n,y),b.target=N,b.relatedTarget=g,S=null,pl(y)===f&&(L=new L(m,p+"enter",C,n,y),L.target=g,L.relatedTarget=N,S=L),N=S,h&&C)t:{L=Rx,m=h,p=C,g=0;for(S=m;S;S=L(S))g++;S=0;for(var z=p;z;z=L(z))S++;for(;0<g-S;)m=L(m),g--;for(;0<S-g;)p=L(p),S--;for(;g--;){if(m===p||p!==null&&m===p.alternate){L=m;break t}m=L(m),p=L(p)}L=null}else L=null;h!==null&&Hm(x,b,h,L,!1),C!==null&&N!==null&&Hm(x,N,C,L,!0)}}}e:{if(b=f?Bi(f):window,h=b.nodeName&&b.nodeName.toLowerCase(),h==="select"||h==="input"&&b.type==="file")var W=tm;else if(em(b))if(G0)W=Vy;else{W=Iy;var O=_y}else h=b.nodeName,!h||h.toLowerCase()!=="input"||b.type!=="checkbox"&&b.type!=="radio"?f&&uu(f.elementType)&&(W=tm):W=Hy;if(W&&(W=W(e,f))){O0(x,W,n,y);break e}O&&O(e,b,f),e==="focusout"&&f&&b.type==="number"&&f.memoizedProps.value!=null&&vd(b,"number",b.value)}switch(O=f?Bi(f):window,e){case"focusin":if(em(O)||O.contentEditable==="true")hl=O,kd=f,Oi=null;break;case"focusout":Oi=kd=hl=null;break;case"mousedown":Ad=!0;break;case"contextmenu":case"mouseup":case"dragend":Ad=!1,im(x,n,y);break;case"selectionchange":if(Uy)break;case"keydown":case"keyup":im(x,n,y)}var V;if(bu)e:{switch(e){case"compositionstart":var P="onCompositionStart";break e;case"compositionend":P="onCompositionEnd";break e;case"compositionupdate":P="onCompositionUpdate";break e}P=void 0}else bl?R0(e,n)&&(P="onCompositionEnd"):e==="keydown"&&n.keyCode===229&&(P="onCompositionStart");if(P&&(T0&&n.locale!=="ko"&&(bl||P!=="onCompositionStart"?P==="onCompositionEnd"&&bl&&(V=D0()):(Un=y,pu=("value"in Un)?Un.value:Un.textContent,bl=!0)),O=ns(f,P),0<O.length&&(P=new Xp(P,e,null,n,y),x.push({event:P,listeners:O}),V?P.data=V:(V=z0(n),V!==null&&(P.data=V)))),V=Oy?Gy(e,n):Fy(e,n))P=ns(f,"onBeforeInput"),0<P.length&&(O=new Xp("onBeforeInput","beforeinput",null,n,y),x.push({event:O,listeners:P}),O.data=V);Dx(x,e,f,n,y)}Lb(x,t)})}function tr(e,t,n){return{instance:e,listener:t,currentTarget:n}}function ns(e,t){for(var n=t+"Capture",a=[];e!==null;){var l=e,i=l.stateNode;if(l=l.tag,l!==5&&l!==26&&l!==27||i===null||(l=Qi(e,n),l!=null&&a.unshift(tr(e,l,i)),l=Qi(e,t),l!=null&&a.push(tr(e,l,i))),e.tag===3)return a;e=e.return}return[]}function Rx(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e?e:null}function Hm(e,t,n,a,l){for(var i=t._reactName,r=[];n!==null&&n!==a;){var s=n,c=s.alternate,f=s.stateNode;if(s=s.tag,c!==null&&c===a)break;s!==5&&s!==26&&s!==27||f===null||(c=f,l?(f=Qi(n,i),f!=null&&r.unshift(tr(n,f,c))):l||(f=Qi(n,i),f!=null&&r.push(tr(n,f,c)))),n=n.return}r.length!==0&&e.push({event:t,listeners:r})}var zx=/\r\n?/g,Ox=/\u0000|\uFFFD/g;function Vm(e){return(typeof e==="string"?e:""+e).replace(zx,`
`).replace(Ox,"")}function Nb(e,t){return t=Vm(t),Vm(e)===t?!0:!1}function se(e,t,n,a,l,i){switch(n){case"children":typeof a==="string"?t==="body"||t==="textarea"&&a===""||Rl(e,a):(typeof a==="number"||typeof a==="bigint")&&t!=="body"&&Rl(e,""+a);break;case"className":oo(e,"class",a);break;case"tabIndex":oo(e,"tabindex",a);break;case"dir":case"role":case"viewBox":case"width":case"height":oo(e,n,a);break;case"style":C0(e,a,i);break;case"data":if(t!=="object"){oo(e,"data",a);break}case"src":case"href":if(a===""&&(t!=="a"||n!=="href")){e.removeAttribute(n);break}if(a==null||typeof a==="function"||typeof a==="symbol"||typeof a==="boolean"){e.removeAttribute(n);break}a=xo(""+a),e.setAttribute(n,a);break;case"action":case"formAction":if(typeof a==="function"){e.setAttribute(n,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof i==="function"&&(n==="formAction"?(t!=="input"&&se(e,t,"name",l.name,l,null),se(e,t,"formEncType",l.formEncType,l,null),se(e,t,"formMethod",l.formMethod,l,null),se(e,t,"formTarget",l.formTarget,l,null)):(se(e,t,"encType",l.encType,l,null),se(e,t,"method",l.method,l,null),se(e,t,"target",l.target,l,null)));if(a==null||typeof a==="symbol"||typeof a==="boolean"){e.removeAttribute(n);break}a=xo(""+a),e.setAttribute(n,a);break;case"onClick":a!=null&&(e.onclick=bn);break;case"onScroll":a!=null&&Z("scroll",e);break;case"onScrollEnd":a!=null&&Z("scrollend",e);break;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!=="object"||!("__html"in a))throw Error(k(61));if(n=a.__html,n!=null){if(l.children!=null)throw Error(k(60));e.innerHTML=n}}break;case"multiple":e.multiple=a&&typeof a!=="function"&&typeof a!=="symbol";break;case"muted":e.muted=a&&typeof a!=="function"&&typeof a!=="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(a==null||typeof a==="function"||typeof a==="boolean"||typeof a==="symbol"){e.removeAttribute("xlink:href");break}n=xo(""+a),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",n);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":a!=null&&typeof a!=="function"&&typeof a!=="symbol"?e.setAttribute(n,""+a):e.removeAttribute(n);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":a&&typeof a!=="function"&&typeof a!=="symbol"?e.setAttribute(n,""):e.removeAttribute(n);break;case"capture":case"download":a===!0?e.setAttribute(n,""):a!==!1&&a!=null&&typeof a!=="function"&&typeof a!=="symbol"?e.setAttribute(n,a):e.removeAttribute(n);break;case"cols":case"rows":case"size":case"span":a!=null&&typeof a!=="function"&&typeof a!=="symbol"&&!isNaN(a)&&1<=a?e.setAttribute(n,a):e.removeAttribute(n);break;case"rowSpan":case"start":a==null||typeof a==="function"||typeof a==="symbol"||isNaN(a)?e.removeAttribute(n):e.setAttribute(n,a);break;case"popover":Z("beforetoggle",e),Z("toggle",e),yo(e,"popover",a);break;case"xlinkActuate":on(e,"http://www.w3.org/1999/xlink","xlink:actuate",a);break;case"xlinkArcrole":on(e,"http://www.w3.org/1999/xlink","xlink:arcrole",a);break;case"xlinkRole":on(e,"http://www.w3.org/1999/xlink","xlink:role",a);break;case"xlinkShow":on(e,"http://www.w3.org/1999/xlink","xlink:show",a);break;case"xlinkTitle":on(e,"http://www.w3.org/1999/xlink","xlink:title",a);break;case"xlinkType":on(e,"http://www.w3.org/1999/xlink","xlink:type",a);break;case"xmlBase":on(e,"http://www.w3.org/XML/1998/namespace","xml:base",a);break;case"xmlLang":on(e,"http://www.w3.org/XML/1998/namespace","xml:lang",a);break;case"xmlSpace":on(e,"http://www.w3.org/XML/1998/namespace","xml:space",a);break;case"is":yo(e,"is",a);break;case"innerText":case"textContent":break;default:if(!(2<n.length)||n[0]!=="o"&&n[0]!=="O"||n[1]!=="n"&&n[1]!=="N")n=oy.get(n)||n,yo(e,n,a)}}function Xd(e,t,n,a,l,i){switch(n){case"style":C0(e,a,i);break;case"dangerouslySetInnerHTML":if(a!=null){if(typeof a!=="object"||!("__html"in a))throw Error(k(61));if(n=a.__html,n!=null){if(l.children!=null)throw Error(k(60));e.innerHTML=n}}break;case"children":typeof a==="string"?Rl(e,a):(typeof a==="number"||typeof a==="bigint")&&Rl(e,""+a);break;case"onScroll":a!=null&&Z("scroll",e);break;case"onScrollEnd":a!=null&&Z("scrollend",e);break;case"onClick":a!=null&&(e.onclick=bn);break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":break;case"innerText":case"textContent":break;default:if(!w0.hasOwnProperty(n))e:{if(n[0]==="o"&&n[1]==="n"&&(l=n.endsWith("Capture"),t=n.slice(2,l?n.length-7:void 0),i=e[tt]||null,i=i!=null?i[n]:null,typeof i==="function"&&e.removeEventListener(t,i,l),typeof a==="function")){typeof i!=="function"&&i!==null&&(n in e?e[n]=null:e.hasAttribute(n)&&e.removeAttribute(n)),e.addEventListener(t,a,l);break e}n in e?e[n]=a:a===!0?e.setAttribute(n,""):yo(e,n,a)}}}function He(e,t,n){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":Z("error",e),Z("load",e);var a=!1,l=!1,i;for(i in n)if(n.hasOwnProperty(i)){var r=n[i];if(r!=null)switch(i){case"src":a=!0;break;case"srcSet":l=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(k(137,t));default:se(e,t,i,r,n,null)}}l&&se(e,t,"srcSet",n.srcSet,n,null),a&&se(e,t,"src",n.src,n,null);return;case"input":Z("invalid",e);var s=i=r=l=null,c=null,f=null;for(a in n)if(n.hasOwnProperty(a)){var y=n[a];if(y!=null)switch(a){case"name":l=y;break;case"type":r=y;break;case"checked":c=y;break;case"defaultChecked":f=y;break;case"value":i=y;break;case"defaultValue":s=y;break;case"children":case"dangerouslySetInnerHTML":if(y!=null)throw Error(k(137,t));break;default:se(e,t,a,y,n,null)}}B0(e,i,s,c,f,r,l,!1);return;case"select":Z("invalid",e),a=r=i=null;for(l in n)if(n.hasOwnProperty(l)&&(s=n[l],s!=null))switch(l){case"value":i=s;break;case"defaultValue":r=s;break;case"multiple":a=s;default:se(e,t,l,s,n,null)}t=i,n=r,e.multiple=!!a,t!=null?Al(e,!!a,t,!1):n!=null&&Al(e,!!a,n,!0);return;case"textarea":Z("invalid",e),i=l=a=null;for(r in n)if(n.hasOwnProperty(r)&&(s=n[r],s!=null))switch(r){case"value":a=s;break;case"defaultValue":l=s;break;case"children":i=s;break;case"dangerouslySetInnerHTML":if(s!=null)throw Error(k(91));break;default:se(e,t,r,s,n,null)}E0(e,a,l,i);return;case"option":for(c in n)if(n.hasOwnProperty(c)&&(a=n[c],a!=null))switch(c){case"selected":e.selected=a&&typeof a!=="function"&&typeof a!=="symbol";break;default:se(e,t,c,a,n,null)}return;case"dialog":Z("beforetoggle",e),Z("toggle",e),Z("cancel",e),Z("close",e);break;case"iframe":case"object":Z("load",e);break;case"video":case"audio":for(a=0;a<er.length;a++)Z(er[a],e);break;case"image":Z("error",e),Z("load",e);break;case"details":Z("toggle",e);break;case"embed":case"source":case"link":Z("error",e),Z("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(f in n)if(n.hasOwnProperty(f)&&(a=n[f],a!=null))switch(f){case"children":case"dangerouslySetInnerHTML":throw Error(k(137,t));default:se(e,t,f,a,n,null)}return;default:if(uu(t)){for(y in n)n.hasOwnProperty(y)&&(a=n[y],a!==void 0&&Xd(e,t,y,a,n,void 0));return}}for(s in n)n.hasOwnProperty(s)&&(a=n[s],a!=null&&se(e,t,s,a,n,null))}function Gx(e,t,n,a){switch(t){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var l=null,i=null,r=null,s=null,c=null,f=null,y=null;for(h in n){var x=n[h];if(n.hasOwnProperty(h)&&x!=null)switch(h){case"checked":break;case"value":break;case"defaultValue":c=x;default:a.hasOwnProperty(h)||se(e,t,h,null,a,x)}}for(var b in a){var h=a[b];if(x=n[b],a.hasOwnProperty(b)&&(h!=null||x!=null))switch(b){case"type":i=h;break;case"name":l=h;break;case"checked":f=h;break;case"defaultChecked":y=h;break;case"value":r=h;break;case"defaultValue":s=h;break;case"children":case"dangerouslySetInnerHTML":if(h!=null)throw Error(k(137,t));break;default:h!==x&&se(e,t,b,h,a,x)}}xd(e,r,s,c,f,y,i,l);return;case"select":h=r=s=b=null;for(i in n)if(c=n[i],n.hasOwnProperty(i)&&c!=null)switch(i){case"value":break;case"multiple":h=c;default:a.hasOwnProperty(i)||se(e,t,i,null,a,c)}for(l in a)if(i=a[l],c=n[l],a.hasOwnProperty(l)&&(i!=null||c!=null))switch(l){case"value":b=i;break;case"defaultValue":s=i;break;case"multiple":r=i;default:i!==c&&se(e,t,l,i,a,c)}t=s,n=r,a=h,b!=null?Al(e,!!n,b,!1):!!a!==!!n&&(t!=null?Al(e,!!n,t,!0):Al(e,!!n,n?[]:"",!1));return;case"textarea":h=b=null;for(s in n)if(l=n[s],n.hasOwnProperty(s)&&l!=null&&!a.hasOwnProperty(s))switch(s){case"value":break;case"children":break;default:se(e,t,s,null,a,l)}for(r in a)if(l=a[r],i=n[r],a.hasOwnProperty(r)&&(l!=null||i!=null))switch(r){case"value":b=l;break;case"defaultValue":h=l;break;case"children":break;case"dangerouslySetInnerHTML":if(l!=null)throw Error(k(91));break;default:l!==i&&se(e,t,r,l,a,i)}L0(e,b,h);return;case"option":for(var C in n)if(b=n[C],n.hasOwnProperty(C)&&b!=null&&!a.hasOwnProperty(C))switch(C){case"selected":e.selected=!1;break;default:se(e,t,C,null,a,b)}for(c in a)if(b=a[c],h=n[c],a.hasOwnProperty(c)&&b!==h&&(b!=null||h!=null))switch(c){case"selected":e.selected=b&&typeof b!=="function"&&typeof b!=="symbol";break;default:se(e,t,c,b,a,h)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var L in n)b=n[L],n.hasOwnProperty(L)&&b!=null&&!a.hasOwnProperty(L)&&se(e,t,L,null,a,b);for(f in a)if(b=a[f],h=n[f],a.hasOwnProperty(f)&&b!==h&&(b!=null||h!=null))switch(f){case"children":case"dangerouslySetInnerHTML":if(b!=null)throw Error(k(137,t));break;default:se(e,t,f,b,a,h)}return;default:if(uu(t)){for(var N in n)b=n[N],n.hasOwnProperty(N)&&b!==void 0&&!a.hasOwnProperty(N)&&Xd(e,t,N,void 0,a,b);for(y in a)b=a[y],h=n[y],!a.hasOwnProperty(y)||b===h||b===void 0&&h===void 0||Xd(e,t,y,b,a,h);return}}for(var m in n)b=n[m],n.hasOwnProperty(m)&&b!=null&&!a.hasOwnProperty(m)&&se(e,t,m,null,a,b);for(x in a)b=a[x],h=n[x],!a.hasOwnProperty(x)||b===h||b==null&&h==null||se(e,t,x,b,a,h)}function Pm(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function Fx(){if(typeof performance.getEntriesByType==="function"){for(var e=0,t=0,n=performance.getEntriesByType("resource"),a=0;a<n.length;a++){var l=n[a],{transferSize:i,initiatorType:r,duration:s}=l;if(i&&s&&Pm(r)){r=0,s=l.responseEnd;for(a+=1;a<n.length;a++){var c=n[a],f=c.startTime;if(f>s)break;var y=c.transferSize,x=c.initiatorType;y&&Pm(x)&&(c=c.responseEnd,r+=y*(c<s?1:(s-f)/(c-f)))}if(--a,t+=8*(i+r)/(l.duration/1000),e++,10<e)break}}if(0<e)return t/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e==="number")?e:5}var Jd=null,Kd=null;function as(e){return e.nodeType===9?e:e.ownerDocument}function Um(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Db(e,t){if(e===0)switch(t){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&t==="foreignObject"?0:e}function Wd(e,t){return e==="textarea"||e==="noscript"||typeof t.children==="string"||typeof t.children==="number"||typeof t.children==="bigint"||typeof t.dangerouslySetInnerHTML==="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var od=null;function Mx(){var e=window.event;if(e&&e.type==="popstate"){if(e===od)return!1;return od=e,!0}return od=null,!1}var Tb=typeof setTimeout==="function"?setTimeout:void 0,qx=typeof clearTimeout==="function"?clearTimeout:void 0,jm=typeof Promise==="function"?Promise:void 0,_x=typeof queueMicrotask==="function"?queueMicrotask:typeof jm<"u"?function(e){return jm.resolve(null).then(e).catch(Ix)}:Tb;function Ix(e){setTimeout(function(){throw e})}function ra(e){return e==="head"}function Qm(e,t){var n=t,a=0;do{var l=n.nextSibling;if(e.removeChild(n),l&&l.nodeType===8)if(n=l.data,n==="/$"||n==="/&"){if(a===0){e.removeChild(l),Il(t);return}a--}else if(n==="$"||n==="$?"||n==="$~"||n==="$!"||n==="&")a++;else if(n==="html")Ui(e.ownerDocument.documentElement);else if(n==="head"){n=e.ownerDocument.head,Ui(n);for(var i=n.firstChild;i;){var r=i.nextSibling,s=i.nodeName;i[cr]||s==="SCRIPT"||s==="STYLE"||s==="LINK"&&i.rel.toLowerCase()==="stylesheet"||n.removeChild(i),i=r}}else n==="body"&&Ui(e.ownerDocument.body);n=l}while(n);Il(t)}function $m(e,t){var n=e;e=0;do{var a=n.nextSibling;if(n.nodeType===1?t?(n._stashedDisplay=n.style.display,n.style.display="none"):(n.style.display=n._stashedDisplay||"",n.getAttribute("style")===""&&n.removeAttribute("style")):n.nodeType===3&&(t?(n._stashedText=n.nodeValue,n.nodeValue=""):n.nodeValue=n._stashedText||""),a&&a.nodeType===8)if(n=a.data,n==="/$")if(e===0)break;else e--;else n!=="$"&&n!=="$?"&&n!=="$~"&&n!=="$!"||e++;n=a}while(n)}function eu(e){var t=e.firstChild;t&&t.nodeType===10&&(t=t.nextSibling);for(;t;){var n=t;switch(t=t.nextSibling,n.nodeName){case"HTML":case"HEAD":case"BODY":eu(n),du(n);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(n.rel.toLowerCase()==="stylesheet")continue}e.removeChild(n)}}function Hx(e,t,n,a){for(;e.nodeType===1;){var l=n;if(e.nodeName.toLowerCase()!==t.toLowerCase()){if(!a&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(!a)if(t==="input"&&e.type==="hidden"){var i=l.name==null?null:""+l.name;if(l.type==="hidden"&&e.getAttribute("name")===i)return e}else return e;else if(!e[cr])switch(t){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(i=e.getAttribute("rel"),i==="stylesheet"&&e.hasAttribute("data-precedence"))break;else if(i!==l.rel||e.getAttribute("href")!==(l.href==null||l.href===""?null:l.href)||e.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin)||e.getAttribute("title")!==(l.title==null?null:l.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(i=e.getAttribute("src"),(i!==(l.src==null?null:l.src)||e.getAttribute("type")!==(l.type==null?null:l.type)||e.getAttribute("crossorigin")!==(l.crossOrigin==null?null:l.crossOrigin))&&i&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}if(e=Tt(e.nextSibling),e===null)break}return null}function Vx(e,t,n){if(t==="")return null;for(;e.nodeType!==3;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!n)return null;if(e=Tt(e.nextSibling),e===null)return null}return e}function Rb(e,t){for(;e.nodeType!==8;){if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!t)return null;if(e=Tt(e.nextSibling),e===null)return null}return e}function tu(e){return e.data==="$?"||e.data==="$~"}function nu(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function Px(e,t){var n=e.ownerDocument;if(e.data==="$~")e._reactRetry=t;else if(e.data!=="$?"||n.readyState!=="loading")t();else{var a=function(){t(),n.removeEventListener("DOMContentLoaded",a)};n.addEventListener("DOMContentLoaded",a),e._reactRetry=a}}function Tt(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?"||t==="$~"||t==="&"||t==="F!"||t==="F")break;if(t==="/$"||t==="/&")return null}}return e}var au=null;function Zm(e){e=e.nextSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="/$"||n==="/&"){if(t===0)return Tt(e.nextSibling);t--}else n!=="$"&&n!=="$!"&&n!=="$?"&&n!=="$~"&&n!=="&"||t++}e=e.nextSibling}return null}function Ym(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var n=e.data;if(n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"){if(t===0)return e;t--}else n!=="/$"&&n!=="/&"||t++}e=e.previousSibling}return null}function zb(e,t,n){switch(t=as(n),e){case"html":if(e=t.documentElement,!e)throw Error(k(452));return e;case"head":if(e=t.head,!e)throw Error(k(453));return e;case"body":if(e=t.body,!e)throw Error(k(454));return e;default:throw Error(k(451))}}function Ui(e){for(var t=e.attributes;t.length;)e.removeAttributeNode(t[0]);du(e)}var Rt=new Map,Xm=new Set;function ls(e){return typeof e.getRootNode==="function"?e.getRootNode():e.nodeType===9?e:e.ownerDocument}var Ln=ae.d;ae.d={f:Ux,r:jx,D:Qx,C:$x,L:Zx,m:Yx,X:Jx,S:Xx,M:Kx};function Ux(){var e=Ln.f(),t=ws();return e||t}function jx(e){var t=Hl(e);t!==null&&t.tag===5&&t.type==="form"?C1(t):Ln.r(e)}var jl=typeof document>"u"?null:document;function Ob(e,t,n){var a=jl;if(a&&typeof t==="string"&&t){var l=Lt(t);l='link[rel="'+e+'"][href="'+l+'"]',typeof n==="string"&&(l+='[crossorigin="'+n+'"]'),Xm.has(l)||(Xm.add(l),e={rel:e,crossOrigin:n,href:t},a.querySelector(l)===null&&(t=a.createElement("link"),He(t,"link",e),Re(t),a.head.appendChild(t)))}}function Qx(e){Ln.D(e),Ob("dns-prefetch",e,null)}function $x(e,t){Ln.C(e,t),Ob("preconnect",e,t)}function Zx(e,t,n){Ln.L(e,t,n);var a=jl;if(a&&e&&t){var l='link[rel="preload"][as="'+Lt(t)+'"]';t==="image"?n&&n.imageSrcSet?(l+='[imagesrcset="'+Lt(n.imageSrcSet)+'"]',typeof n.imageSizes==="string"&&(l+='[imagesizes="'+Lt(n.imageSizes)+'"]')):l+='[href="'+Lt(e)+'"]':l+='[href="'+Lt(e)+'"]';var i=l;switch(t){case"style":i=_l(e);break;case"script":i=Ql(e)}Rt.has(i)||(e=me({rel:"preload",href:t==="image"&&n&&n.imageSrcSet?void 0:e,as:t},n),Rt.set(i,e),a.querySelector(l)!==null||t==="style"&&a.querySelector(br(i))||t==="script"&&a.querySelector(hr(i))||(t=a.createElement("link"),He(t,"link",e),Re(t),a.head.appendChild(t)))}}function Yx(e,t){Ln.m(e,t);var n=jl;if(n&&e){var a=t&&typeof t.as==="string"?t.as:"script",l='link[rel="modulepreload"][as="'+Lt(a)+'"][href="'+Lt(e)+'"]',i=l;switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":i=Ql(e)}if(!Rt.has(i)&&(e=me({rel:"modulepreload",href:e},t),Rt.set(i,e),n.querySelector(l)===null)){switch(a){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(n.querySelector(hr(i)))return}a=n.createElement("link"),He(a,"link",e),Re(a),n.head.appendChild(a)}}}function Xx(e,t,n){Ln.S(e,t,n);var a=jl;if(a&&e){var l=kl(a).hoistableStyles,i=_l(e);t=t||"default";var r=l.get(i);if(!r){var s={loading:0,preload:null};if(r=a.querySelector(br(i)))s.loading=5;else{e=me({rel:"stylesheet",href:e,"data-precedence":t},n),(n=Rt.get(i))&&Zu(e,n);var c=r=a.createElement("link");Re(c),He(c,"link",e),c._p=new Promise(function(f,y){c.onload=f,c.onerror=y}),c.addEventListener("load",function(){s.loading|=1}),c.addEventListener("error",function(){s.loading|=2}),s.loading|=4,Do(r,t,a)}r={type:"stylesheet",instance:r,count:1,state:s},l.set(i,r)}}}function Jx(e,t){Ln.X(e,t);var n=jl;if(n&&e){var a=kl(n).hoistableScripts,l=Ql(e),i=a.get(l);i||(i=n.querySelector(hr(l)),i||(e=me({src:e,async:!0},t),(t=Rt.get(l))&&Yu(e,t),i=n.createElement("script"),Re(i),He(i,"link",e),n.head.appendChild(i)),i={type:"script",instance:i,count:1,state:null},a.set(l,i))}}function Kx(e,t){Ln.M(e,t);var n=jl;if(n&&e){var a=kl(n).hoistableScripts,l=Ql(e),i=a.get(l);i||(i=n.querySelector(hr(l)),i||(e=me({src:e,async:!0,type:"module"},t),(t=Rt.get(l))&&Yu(e,t),i=n.createElement("script"),Re(i),He(i,"link",e),n.head.appendChild(i)),i={type:"script",instance:i,count:1,state:null},a.set(l,i))}}function Jm(e,t,n,a){var l=(l=Zn.current)?ls(l):null;if(!l)throw Error(k(446));switch(e){case"meta":case"title":return null;case"style":return typeof n.precedence==="string"&&typeof n.href==="string"?(t=_l(n.href),n=kl(l).hoistableStyles,a=n.get(t),a||(a={type:"style",instance:null,count:0,state:null},n.set(t,a)),a):{type:"void",instance:null,count:0,state:null};case"link":if(n.rel==="stylesheet"&&typeof n.href==="string"&&typeof n.precedence==="string"){e=_l(n.href);var i=kl(l).hoistableStyles,r=i.get(e);if(r||(l=l.ownerDocument||l,r={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},i.set(e,r),(i=l.querySelector(br(e)))&&!i._p&&(r.instance=i,r.state.loading=5),Rt.has(e)||(n={rel:"preload",as:"style",href:n.href,crossOrigin:n.crossOrigin,integrity:n.integrity,media:n.media,hrefLang:n.hrefLang,referrerPolicy:n.referrerPolicy},Rt.set(e,n),i||Wx(l,e,n,r.state))),t&&a===null)throw Error(k(528,""));return r}if(t&&a!==null)throw Error(k(529,""));return null;case"script":return t=n.async,n=n.src,typeof n==="string"&&t&&typeof t!=="function"&&typeof t!=="symbol"?(t=Ql(n),n=kl(l).hoistableScripts,a=n.get(t),a||(a={type:"script",instance:null,count:0,state:null},n.set(t,a)),a):{type:"void",instance:null,count:0,state:null};default:throw Error(k(444,e))}}function _l(e){return'href="'+Lt(e)+'"'}function br(e){return'link[rel="stylesheet"]['+e+"]"}function Gb(e){return me({},e,{"data-precedence":e.precedence,precedence:null})}function Wx(e,t,n,a){e.querySelector('link[rel="preload"][as="style"]['+t+"]")?a.loading=1:(t=e.createElement("link"),a.preload=t,t.addEventListener("load",function(){return a.loading|=1}),t.addEventListener("error",function(){return a.loading|=2}),He(t,"link",n),Re(t),e.head.appendChild(t))}function Ql(e){return'[src="'+Lt(e)+'"]'}function hr(e){return"script[async]"+e}function Km(e,t,n){if(t.count++,t.instance===null)switch(t.type){case"style":var a=e.querySelector('style[data-href~="'+Lt(n.href)+'"]');if(a)return t.instance=a,Re(a),a;var l=me({},n,{"data-href":n.href,"data-precedence":n.precedence,href:null,precedence:null});return a=(e.ownerDocument||e).createElement("style"),Re(a),He(a,"style",l),Do(a,n.precedence,e),t.instance=a;case"stylesheet":l=_l(n.href);var i=e.querySelector(br(l));if(i)return t.state.loading|=4,t.instance=i,Re(i),i;a=Gb(n),(l=Rt.get(l))&&Zu(a,l),i=(e.ownerDocument||e).createElement("link"),Re(i);var r=i;return r._p=new Promise(function(s,c){r.onload=s,r.onerror=c}),He(i,"link",a),t.state.loading|=4,Do(i,n.precedence,e),t.instance=i;case"script":if(i=Ql(n.src),l=e.querySelector(hr(i)))return t.instance=l,Re(l),l;if(a=n,l=Rt.get(i))a=me({},n),Yu(a,l);return e=e.ownerDocument||e,l=e.createElement("script"),Re(l),He(l,"link",a),e.head.appendChild(l),t.instance=l;case"void":return null;default:throw Error(k(443,t.type))}else t.type==="stylesheet"&&(t.state.loading&4)===0&&(a=t.instance,t.state.loading|=4,Do(a,n.precedence,e));return t.instance}function Do(e,t,n){for(var a=n.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),l=a.length?a[a.length-1]:null,i=l,r=0;r<a.length;r++){var s=a[r];if(s.dataset.precedence===t)i=s;else if(i!==l)break}i?i.parentNode.insertBefore(e,i.nextSibling):(t=n.nodeType===9?n.head:n,t.insertBefore(e,t.firstChild))}function Zu(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.title==null&&(e.title=t.title)}function Yu(e,t){e.crossOrigin==null&&(e.crossOrigin=t.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=t.referrerPolicy),e.integrity==null&&(e.integrity=t.integrity)}var To=null;function Wm(e,t,n){if(To===null){var a=new Map,l=To=new Map;l.set(n,a)}else l=To,a=l.get(n),a||(a=new Map,l.set(n,a));if(a.has(e))return a;a.set(e,null),n=n.getElementsByTagName(e);for(l=0;l<n.length;l++){var i=n[l];if(!(i[cr]||i[qe]||e==="link"&&i.getAttribute("rel")==="stylesheet")&&i.namespaceURI!=="http://www.w3.org/2000/svg"){var r=i.getAttribute(t)||"";r=e+r;var s=a.get(r);s?s.push(i):a.set(r,[i])}}return a}function e0(e,t,n){e=e.ownerDocument||e,e.head.insertBefore(n,t==="title"?e.querySelector("head > title"):null)}function e2(e,t,n){if(n===1||t.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof t.precedence!=="string"||typeof t.href!=="string"||t.href==="")break;return!0;case"link":if(typeof t.rel!=="string"||typeof t.href!=="string"||t.href===""||t.onLoad||t.onError)break;switch(t.rel){case"stylesheet":return e=t.disabled,typeof t.precedence==="string"&&e==null;default:return!0}case"script":if(t.async&&typeof t.async!=="function"&&typeof t.async!=="symbol"&&!t.onLoad&&!t.onError&&t.src&&typeof t.src==="string")return!0}return!1}function Fb(e){return e.type==="stylesheet"&&(e.state.loading&3)===0?!1:!0}function t2(e,t,n,a){if(n.type==="stylesheet"&&(typeof a.media!=="string"||matchMedia(a.media).matches!==!1)&&(n.state.loading&4)===0){if(n.instance===null){var l=_l(a.href),i=t.querySelector(br(l));if(i){t=i._p,t!==null&&typeof t==="object"&&typeof t.then==="function"&&(e.count++,e=is.bind(e),t.then(e,e)),n.state.loading|=4,n.instance=i,Re(i);return}i=t.ownerDocument||t,a=Gb(a),(l=Rt.get(l))&&Zu(a,l),i=i.createElement("link"),Re(i);var r=i;r._p=new Promise(function(s,c){r.onload=s,r.onerror=c}),He(i,"link",a),n.instance=i}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(n,t),(t=n.state.preload)&&(n.state.loading&3)===0&&(e.count++,n=is.bind(e),t.addEventListener("load",n),t.addEventListener("error",n))}}var sd=0;function n2(e,t){return e.stylesheets&&e.count===0&&Ro(e,e.stylesheets),0<e.count||0<e.imgCount?function(n){var a=setTimeout(function(){if(e.stylesheets&&Ro(e,e.stylesheets),e.unsuspend){var i=e.unsuspend;e.unsuspend=null,i()}},60000+t);0<e.imgBytes&&sd===0&&(sd=62500*Fx());var l=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Ro(e,e.stylesheets),e.unsuspend)){var i=e.unsuspend;e.unsuspend=null,i()}},(e.imgBytes>sd?50:800)+t);return e.unsuspend=n,function(){e.unsuspend=null,clearTimeout(a),clearTimeout(l)}}:null}function is(){if(this.count--,this.count===0&&(this.imgCount===0||!this.waitingForImages)){if(this.stylesheets)Ro(this,this.stylesheets);else if(this.unsuspend){var e=this.unsuspend;this.unsuspend=null,e()}}}var rs=null;function Ro(e,t){e.stylesheets=null,e.unsuspend!==null&&(e.count++,rs=new Map,t.forEach(a2,e),rs=null,is.call(e))}function a2(e,t){if(!(t.state.loading&4)){var n=rs.get(e);if(n)var a=n.get(null);else{n=new Map,rs.set(e,n);for(var l=e.querySelectorAll("link[data-precedence],style[data-precedence]"),i=0;i<l.length;i++){var r=l[i];if(r.nodeName==="LINK"||r.getAttribute("media")!=="not all")n.set(r.dataset.precedence,r),a=r}a&&n.set(null,a)}l=t.instance,r=l.getAttribute("data-precedence"),i=n.get(r)||a,i===a&&n.set(null,l),n.set(r,l),this.count++,a=is.bind(this),l.addEventListener("load",a),l.addEventListener("error",a),i?i.parentNode.insertBefore(l,i.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(l,e.firstChild)),t.state.loading|=4}}var nr={$$typeof:mn,Provider:null,Consumer:null,_currentValue:wa,_currentValue2:wa,_threadCount:0};function l2(e,t,n,a,l,i,r,s,c){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=Gc(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=Gc(0),this.hiddenUpdates=Gc(null),this.identifierPrefix=a,this.onUncaughtError=l,this.onCaughtError=i,this.onRecoverableError=r,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=c,this.incompleteTransitions=new Map}function i2(e,t,n,a,l,i,r,s,c,f,y,x){return e=new l2(e,t,n,r,c,f,y,x,s),t=1,i===!0&&(t|=24),i=ct(3,null,null,t),e.current=i,i.stateNode=e,t=wu(),t.refCount++,e.pooledCache=t,t.refCount++,i.memoizedState={element:a,isDehydrated:n,cache:t},Bu(i),e}function r2(e){if(!e)return xl;return e=xl,e}function Mb(e,t,n,a,l,i){l=r2(l),a.context===null?a.context=l:a.pendingContext=l,a=La(t),a.payload={element:n},i=i===void 0?null:i,i!==null&&(a.callback=i),n=Ea(e,a,t),n!==null&&(et(n,e,t),Fi(n,e,t))}function t0(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var n=e.retryLane;e.retryLane=n!==0&&n<t?n:t}}function Xu(e,t){t0(e,t),(e=e.alternate)&&t0(e,t)}function qb(e){if(e.tag===13||e.tag===31){var t=Ma(e,67108864);t!==null&&et(t,e,67108864),Xu(e,67108864)}}function n0(e){if(e.tag===13||e.tag===31){var t=Dt();t=x0(t);var n=Ma(e,t);n!==null&&et(n,e,t),Xu(e,t)}}var os=!0;function o2(e,t,n,a){var l=H.T;H.T=null;var i=ae.p;try{ae.p=2,Ju(e,t,n,a)}finally{ae.p=i,H.T=l}}function s2(e,t,n,a){var l=H.T;H.T=null;var i=ae.p;try{ae.p=8,Ju(e,t,n,a)}finally{ae.p=i,H.T=l}}function Ju(e,t,n,a){if(os){var l=lu(a);if(l===null)rd(e,t,a,ss,n),a0(e,a);else if(d2(l,e,t,n,a))a.stopPropagation();else if(a0(e,a),t&4&&-1<c2.indexOf(e)){for(;l!==null;){var i=Hl(l);if(i!==null)switch(i.tag){case 3:if(i=i.stateNode,i.current.memoizedState.isDehydrated){var r=ya(i.pendingLanes);if(r!==0){var s=i;s.pendingLanes|=2;for(s.entangledLanes|=2;r;){var c=1<<31-pt(r);s.entanglements[1]|=c,r&=~c}Bn(i),(ne&6)===0&&(Jo=ut()+500,mr(0,!1))}}break;case 31:case 13:s=Ma(i,2),s!==null&&et(s,i,2),ws(),Xu(i,2)}if(i=lu(a),i===null&&rd(e,t,a,ss,n),i===l)break;l=i}l!==null&&a.stopPropagation()}else rd(e,t,a,null,n)}}function lu(e){return e=fu(e),Ku(e)}var ss=null;function Ku(e){if(ss=null,e=pl(e),e!==null){var t=ir(e);if(t===null)e=null;else{var n=t.tag;if(n===13){if(e=o0(t),e!==null)return e;e=null}else if(n===31){if(e=s0(t),e!==null)return e;e=null}else if(n===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null)}}return ss=e,null}function _b(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(jg()){case f0:return 2;case p0:return 8;case Mo:case Qg:return 32;case m0:return 268435456;default:return 32}default:return 32}}var iu=!1,Kn=null,Wn=null,ea=null,ar=new Map,lr=new Map,Vn=[],c2="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function a0(e,t){switch(e){case"focusin":case"focusout":Kn=null;break;case"dragenter":case"dragleave":Wn=null;break;case"mouseover":case"mouseout":ea=null;break;case"pointerover":case"pointerout":ar.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":lr.delete(t.pointerId)}}function wi(e,t,n,a,l,i){if(e===null||e.nativeEvent!==i)return e={blockedOn:t,domEventName:n,eventSystemFlags:a,nativeEvent:i,targetContainers:[l]},t!==null&&(t=Hl(t),t!==null&&qb(t)),e;return e.eventSystemFlags|=a,t=e.targetContainers,l!==null&&t.indexOf(l)===-1&&t.push(l),e}function d2(e,t,n,a,l){switch(t){case"focusin":return Kn=wi(Kn,e,t,n,a,l),!0;case"dragenter":return Wn=wi(Wn,e,t,n,a,l),!0;case"mouseover":return ea=wi(ea,e,t,n,a,l),!0;case"pointerover":var i=l.pointerId;return ar.set(i,wi(ar.get(i)||null,e,t,n,a,l)),!0;case"gotpointercapture":return i=l.pointerId,lr.set(i,wi(lr.get(i)||null,e,t,n,a,l)),!0}return!1}function Ib(e){var t=pl(e.target);if(t!==null){var n=ir(t);if(n!==null){if(t=n.tag,t===13){if(t=o0(n),t!==null){e.blockedOn=t,Vp(e.priority,function(){n0(n)});return}}else if(t===31){if(t=s0(n),t!==null){e.blockedOn=t,Vp(e.priority,function(){n0(n)});return}}else if(t===3&&n.stateNode.current.memoizedState.isDehydrated){e.blockedOn=n.tag===3?n.stateNode.containerInfo:null;return}}}e.blockedOn=null}function zo(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var n=lu(e.nativeEvent);if(n===null){n=e.nativeEvent;var a=new n.constructor(n.type,n);Sd=a,n.target.dispatchEvent(a),Sd=null}else return t=Hl(n),t!==null&&qb(t),e.blockedOn=n,!1;t.shift()}return!0}function l0(e,t,n){zo(e)&&n.delete(t)}function u2(){iu=!1,Kn!==null&&zo(Kn)&&(Kn=null),Wn!==null&&zo(Wn)&&(Wn=null),ea!==null&&zo(ea)&&(ea=null),ar.forEach(l0),lr.forEach(l0)}function ho(e,t){e.blockedOn===t&&(e.blockedOn=null,iu||(iu=!0,ba(ma,u2)))}var go=null;function i0(e){go!==e&&(go=e,ba(ma,function(){go===e&&(go=null);for(var t=0;t<e.length;t+=3){var n=e[t],a=e[t+1],l=e[t+2];if(typeof a!=="function")if(Ku(a||n)===null)continue;else break;var i=Hl(n);i!==null&&(e.splice(t,3),t-=3,Md(i,{pending:!0,data:l,method:n.method,action:a},a,l))}}))}function Il(e){function t(c){return ho(c,e)}Kn!==null&&ho(Kn,e),Wn!==null&&ho(Wn,e),ea!==null&&ho(ea,e),ar.forEach(t),lr.forEach(t);for(var n=0;n<Vn.length;n++){var a=Vn[n];a.blockedOn===e&&(a.blockedOn=null)}for(;0<Vn.length&&(n=Vn[0],n.blockedOn===null);)Ib(n),n.blockedOn===null&&Vn.shift();if(n=(e.ownerDocument||e).$$reactFormReplay,n!=null)for(a=0;a<n.length;a+=3){var l=n[a],i=n[a+1],r=l[tt]||null;if(typeof i==="function")r||i0(n);else if(r){var s=null;if(i&&i.hasAttribute("formAction")){if(l=i,r=i[tt]||null)s=r.formAction;else if(Ku(l)!==null)continue}else s=r.action;typeof s==="function"?n[a+1]=s:(n.splice(a,3),a-=3),i0(n)}}}function f2(){function e(i){i.canIntercept&&i.info==="react-transition"&&i.intercept({handler:function(){return new Promise(function(r){return l=r})},focusReset:"manual",scroll:"manual"})}function t(){l!==null&&(l(),l=null),a||setTimeout(n,20)}function n(){if(!a&&!navigation.transition){var i=navigation.currentEntry;i&&i.url!=null&&navigation.navigate(i.url,{state:i.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation==="object"){var a=!1,l=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",t),navigation.addEventListener("navigateerror",t),setTimeout(n,100),function(){a=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",t),navigation.removeEventListener("navigateerror",t),l!==null&&(l(),l=null)}}}function Wu(e){this._internalRoot=e}ef.prototype.render=Wu.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(k(409));var n=t.current,a=Dt();Mb(n,a,e,t,null,null)};ef.prototype.unmount=Wu.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;Mb(e.current,2,null,e,null,null),ws(),t[sr]=null}};function ef(e){this._internalRoot=e}ef.prototype.unstable_scheduleHydration=function(e){if(e){var t=v0();e={blockedOn:null,target:e,priority:t};for(var n=0;n<Vn.length&&t!==0&&t<Vn[n].priority;n++);Vn.splice(n,0,e),n===0&&Ib(e)}};var r0=vc;if(r0!=="19.2.5")throw Error(k(527,r0,"19.2.5"));ae.findDOMNode=function(e){var t=e._reactInternals;if(t===void 0){if(typeof e.render==="function")throw Error(k(188));throw e=Object.keys(e).join(","),Error(k(268,e))}return e=qg(t),e=e!==null?c0(e):null,e=e===null?null:e.stateNode,e};var p2={bundleType:0,version:"19.2.5",rendererPackageName:"react-dom",currentDispatcherRef:H,reconcilerVersion:"19.2.5"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){if(dl=__REACT_DEVTOOLS_GLOBAL_HOOK__,!dl.isDisabled&&dl.supportsFiber)try{rr=dl.inject(p2),ft=dl}catch(e){}}var dl;var tf=function(e,t){if(!Mg(e))throw Error(k(299));var n=!1,a="",l=sx,i=cx,r=dx;return t!==null&&t!==void 0&&(t.unstable_strictMode===!0&&(n=!0),t.identifierPrefix!==void 0&&(a=t.identifierPrefix),t.onUncaughtError!==void 0&&(l=t.onUncaughtError),t.onCaughtError!==void 0&&(i=t.onCaughtError),t.onRecoverableError!==void 0&&(r=t.onRecoverableError)),t=i2(e,1,!1,null,null,n,a,null,l,i,r,f2),e[sr]=t.current,Eb(e),new Wu(t)};Hb();var Vb=`
:root{
 --bg:#f4f6f7;--panel:#ffffff;--panel2:#eef3f5;--ink:#16202a;--muted:#5b6b78;--line:#d7dee4;
 --accent:#0e7490;--accent-ink:#ffffff;--accent-soft:#e0f2f7;--warn:#b45309;--warn-soft:#fdf0e0;
 --ok:#15803d;--bad:#b91c1c;--code-bg:#0f1c26;--code-ink:#d7e8f2;--chip:#e8eef2;
}
@media (prefers-color-scheme:dark){
 :root{--bg:#0d141b;--panel:#16202a;--panel2:#1b2833;--ink:#e6edf2;--muted:#9db0bd;--line:#2a3a47;
 --accent:#22a8c7;--accent-ink:#06202a;--accent-soft:#12333f;--warn:#f2b26b;--warn-soft:#3a2a16;
 --ok:#4ade80;--bad:#f87171;--code-bg:#08131b;--code-ink:#cfe6f2;--chip:#22323f;}
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif}
.mono,code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace}
code{word-break:break-all}
.strong{font-weight:700}.pre{white-space:pre-wrap;word-break:break-word}
a{color:var(--accent)}
button,input,textarea{font:inherit;color:inherit}
.layout{display:flex;align-items:flex-start;max-width:1340px;margin:0 auto}
.wrap{flex:1 1 auto;min-width:0;max-width:960px;margin:0 auto;padding:0 24px 104px;transition:max-width .2s ease}
.sidebar-collapsed .wrap{max-width:1160px}
.menu-btn{display:none;position:fixed;left:12px;top:12px;z-index:35;width:44px;height:44px;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:11px;background:var(--panel);color:var(--ink);cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.14)}
.menu-btn svg{width:22px;height:22px;display:block}
.menu-btn:focus-visible,.sidebar button:focus-visible,.sidebar a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.sidebar-backdrop{position:fixed;inset:0;z-index:45;background:rgba(9,17,23,.46)}
.sidebar-backdrop[hidden]{display:none}
.sidebar{position:sticky;top:0;z-index:40;flex:0 0 268px;width:268px;height:100dvh;display:flex;flex-direction:column;background:var(--panel);border-right:1px solid var(--line);padding:14px 12px 16px;transition:flex-basis .2s ease,width .2s ease,transform .22s ease}
.sidebar-collapsed .sidebar{flex-basis:60px;width:60px;padding-left:10px;padding-right:10px}
.side-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 4px 10px;border-bottom:1px solid var(--line);margin-bottom:10px}
.side-title{font-weight:800;font-size:15px;white-space:nowrap}
.sidebar-collapsed .side-title{display:none}
.sidebar-collapsed .side-top{justify-content:center;padding-left:0;padding-right:0}
#sidebar-toggle{flex:0 0 auto;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--ink);cursor:pointer}
#sidebar-toggle svg{width:20px;height:20px;display:block;transition:transform .18s ease}
.sidebar-collapsed #sidebar-toggle svg{transform:rotate(180deg)}
.side-nav{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:2px;scrollbar-width:thin}
.rail-nav{display:none}
.sidebar-collapsed .side-groups{display:none}
.sidebar-collapsed .rail-nav{display:flex;flex-direction:column;gap:8px;align-items:center;padding-top:4px}
.rail-nav a{width:40px;height:40px;display:flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:10px;background:var(--panel2);color:var(--ink);text-decoration:none;font-weight:800}
.rail-nav a:hover,.rail-nav a.active{background:var(--accent-soft);color:var(--accent);border-color:var(--accent)}
.side-group{margin-bottom:6px}
.side-group-head{width:100%;display:flex;align-items:center;gap:6px;min-height:40px;padding:7px 9px;border:0;border-radius:9px;background:transparent;color:var(--ink);cursor:pointer;text-align:left;font-weight:800}
.side-group-head:hover{background:var(--panel2)}
.side-group-name{flex:1;min-width:0}
.side-count{color:var(--muted);background:var(--chip);border-radius:999px;padding:0 7px;line-height:20px;font-size:12px;font-weight:600}
.side-chev{color:var(--muted);font-size:12px;transition:transform .15s ease}
.side-group.collapsed>.side-group-head .side-chev{transform:rotate(-90deg)}
.side-group.collapsed>.side-group-body{display:none}
.side-group-body{padding:2px 0 8px 8px}
.side-link{display:flex;gap:8px;align-items:baseline;padding:7px 9px;border-radius:8px;color:var(--ink);text-decoration:none;font-size:13.5px;line-height:1.4;min-height:36px}
.side-link:hover{background:var(--panel2)}
.side-link.active{background:var(--accent-soft);color:var(--accent);font-weight:700}
.side-link.filtered{opacity:.38}
.side-link.overview{font-weight:700}
.side-code{flex:0 1 auto;white-space:nowrap;color:var(--accent);font-weight:700;font-size:12.5px}
.side-link.active .side-code{color:inherit}
.side-name{flex:1;min-width:0;overflow-wrap:anywhere}
.side-subgroup{margin:2px 0}
.side-subgroup>.side-group-head{font-size:13.5px;font-weight:700;min-height:38px}
.side-subgroup>.side-group-body{padding-left:8px}
h3[id]{scroll-margin-top:84px}
@media (max-width:1024px){
 .layout{display:block}
 .sidebar{position:fixed;left:0;top:0;bottom:0;z-index:50;width:min(320px,86vw);flex:none;display:none;box-shadow:0 0 40px rgba(0,0,0,.25)}
 body.sidebar-open{overflow:hidden}
 body.sidebar-open .sidebar{display:flex;animation:drawer-in .22s ease}
 @keyframes drawer-in{from{transform:translateX(-105%)}to{transform:none}}
 .sidebar-collapsed .sidebar{width:min(320px,86vw);flex:none;padding-left:12px;padding-right:12px}
 .sidebar-collapsed .side-groups{display:block}
 .sidebar-collapsed .rail-nav{display:none}
 .sidebar-collapsed .side-title{display:block}
 .sidebar-collapsed .side-top{justify-content:space-between;padding-left:4px;padding-right:4px}
 .sidebar-collapsed #sidebar-toggle svg{transform:none}
 .wrap,.sidebar-collapsed .wrap{max-width:none;padding:0 16px 104px}
 .menu-btn{display:inline-flex}
 .wrap header{padding:22px 0 6px 56px}
 .bar-row{padding-left:54px}
}
@media (prefers-reduced-motion:reduce){.sidebar,.wrap,#sidebar-toggle svg,.side-chev{transition:none}body.sidebar-open .sidebar{animation:none}}
@media print{.sidebar,.menu-btn,.sidebar-backdrop{display:none}.layout{display:block}.wrap,.sidebar-collapsed .wrap{max-width:none;padding:0}}
header{padding:26px 0 6px}
.kicker{color:var(--accent);font-weight:700;font-size:13px;letter-spacing:.04em;margin:0 0 6px}
h1{font-size:clamp(24px,4.5vw,34px);line-height:1.25;margin:0 0 8px}
.lede{color:var(--muted);margin:0;max-width:760px}
.bar{position:sticky;top:0;z-index:20;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 0;margin-top:16px}
.bar-row{display:flex;gap:14px;align-items:center;flex-wrap:wrap}
.search{flex:1 1 240px;display:flex;align-items:center;gap:8px;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:0 12px}
.search input{flex:1;min-width:0;border:0;background:transparent;min-height:42px;outline:none;padding:0}
.count{color:var(--muted);font-size:13px;white-space:nowrap}
section{margin-top:34px;scroll-margin-top:76px}
h2{font-size:21px;margin:0 0 4px}
h3{font-size:16px;margin:22px 0 6px}
.sec-desc{color:var(--muted);margin:0 0 14px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.kv{display:grid;grid-template-columns:150px 1fr;gap:6px 16px;margin:0}
.kv dt{font-weight:700}.kv dd{margin:0}
.frame{display:flex;flex-wrap:wrap;border:1px solid var(--line);border-radius:10px;overflow:hidden;margin:14px 0 6px}
.frame div{padding:10px 14px;min-width:96px}
.frame .f1{background:var(--accent);color:var(--accent-ink)}
.frame .f2{background:var(--accent-soft)}
.frame .f3{background:var(--warn-soft)}
.frame .f4{background:var(--code-bg);color:var(--code-ink);flex:1}
.frame b{display:block;font-size:17px;word-break:break-all}
.frame span{font-size:12px;opacity:.85}
ul.tight{margin:8px 0;padding-left:20px}ul.tight li{margin:4px 0}
ol.steps{margin:8px 0;padding-left:22px}ol.steps li{margin:6px 0}
.warn{border:1px solid var(--line);background:var(--warn-soft);border-radius:10px;padding:10px 14px;margin:14px 0 0}
.warn b{color:var(--warn)}
.cmd{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:12px;scroll-margin-top:84px}
.cmd-head{display:flex;flex-wrap:wrap;gap:8px;align-items:baseline;cursor:pointer}
.head-toggle{margin-left:auto;width:36px;height:36px;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:8px;background:var(--panel2);color:var(--accent);cursor:pointer;font-size:15px}
.head-toggle span{display:block;transition:transform .15s ease}
.cmd.fields-open .head-toggle span{transform:rotate(90deg)}
.head-toggle:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.cmd-code{font-size:20px;font-weight:800;color:var(--accent)}
.cmd-head h3{margin:0;font-size:17px}
.tag{display:inline-flex;align-items:center;min-height:24px;padding:0 9px;border-radius:999px;background:var(--chip);font-size:12px;font-weight:700}
.tag.scope{background:var(--accent-soft)}
.fb-badge{text-decoration:none;color:var(--accent);background:var(--accent-soft);min-height:28px}
.fb-badge:hover{text-decoration:underline}
.use{margin:4px 0 8px}
.key{margin:0 0 8px;color:var(--muted);font-size:14px}
table{width:100%;border-collapse:collapse;font-size:14px}
th,td{text-align:left;vertical-align:top;padding:7px 10px;border-bottom:1px solid var(--line)}
th{color:var(--muted);font-size:13px;background:var(--panel2)}
tr:last-child td{border-bottom:0}
.field-remark{word-break:break-word}
.remark-text{line-height:1.55}
.remark-items{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.remark-items:first-child{margin-top:0}
.remark-text+.remark-items,.remark-items+.remark-text,.remark-groups+.remark-text,.remark-text+.remark-groups{margin-top:6px}
.remark-chip{display:inline-flex;align-items:baseline;gap:6px;min-width:0;background:var(--panel2);border:1px solid var(--line);border-radius:7px;padding:3px 8px;font-size:12.5px;line-height:1.45}
.remark-chip b{color:var(--accent);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-weight:700;white-space:nowrap}
.remark-chip.has-value b::after{content:" ·";color:var(--muted);font-weight:400}
.remark-chip .remark-num{color:var(--muted);font-weight:800;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.remark-chip .remark-label{font-weight:700;white-space:nowrap}
.remark-items.numbered{flex-direction:column;align-items:flex-start}
.remark-chip span{overflow-wrap:anywhere}
.remark-items.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
tr.remark-wide td{background:var(--panel2);padding:10px}
tr.remark-wide .remark-chip{background:var(--panel)}
tr.search-hit td{background:var(--accent-soft)!important}
.remark-groups{display:grid;gap:6px}
.remark-group{display:flex;gap:8px;align-items:flex-start}
.remark-group-label{flex:0 0 52px;padding-top:5px;color:var(--muted);font-size:12px;font-weight:800}
.remark-group .remark-items{flex:1;min-width:0;margin-top:0}
.remark-toggle{margin-top:8px;min-height:36px;padding:5px 12px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--accent);font-weight:700;font-size:13px;cursor:pointer}
.remark-toggle:hover{border-color:var(--accent)}
.remark-toggle:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.remark-long:not(.expanded) .remark-extra{display:none}
.remark-long:not(.expanded) .remark-groups>.remark-group:nth-child(n+3){display:none}
.remark-long:not(.expanded) .remark-items.grid>.remark-chip:nth-child(n+9){display:none}
@media (max-width:900px){
 .remark-items.grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 .remark-long:not(.expanded) .remark-items.grid>.remark-chip:nth-child(n+7){display:none}
 .remark-group .remark-chip{flex:1 1 calc(33.333% - 6px)}
}
@media (max-width:560px){
 .remark-items.grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .remark-long:not(.expanded) .remark-items.grid>.remark-chip:nth-child(n+5){display:none}
 .remark-group-label{flex-basis:44px}
 .remark-group .remark-chip{flex:1 1 calc(50% - 6px)}
}
.note{display:flex;gap:8px;align-items:flex-start;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:7px 10px;font-size:13px;line-height:1.5;word-break:break-word;margin-top:8px}
.note-title{flex:0 0 auto;padding-top:1px;font-weight:800;font-size:12.5px;color:var(--muted)}
.note-items{flex:1;min-width:0;display:grid;gap:3px}
.note-item{display:flex;gap:6px;align-items:flex-start;min-width:0}
.note-num{flex:0 0 auto;color:var(--accent);font-weight:800;font-size:12.5px;line-height:1.55}
.note-body{flex:1;min-width:0}
.note-text{overflow-wrap:anywhere}
.note-sub{color:var(--muted);font-size:12px;line-height:1.5}
.note-eg{font-weight:800;color:var(--accent)}
.note-frame{display:flex;gap:6px;align-items:flex-start;margin:3px 0 1px;min-width:0}
.note-frame code{flex:1;min-width:0;background:var(--code-bg);color:var(--code-ink);border-radius:7px;padding:6px 8px;font-size:12.5px;line-height:1.5;white-space:pre-wrap;word-break:break-all}
.note-frame .copy-btn{flex:0 0 auto;min-height:32px;padding:2px 10px;font-size:12px}
details.note-frame-long{flex:1;min-width:0}
details.note-frame-long>summary{min-height:32px;font-size:12.5px;color:var(--accent);font-weight:700}
details.note-frame-long code{display:block;margin-top:2px}
.example{margin-top:10px}
.example-head{display:flex;justify-content:space-between;align-items:center;gap:8px}
.example-head span{font-size:13px;font-weight:700;color:var(--muted)}
.copy-btn{min-height:36px;padding:4px 12px;border-radius:8px;border:1px solid var(--line);background:var(--panel);font-size:13px;font-weight:600;cursor:pointer}
.output{background:var(--code-bg);color:var(--code-ink);border-radius:9px;padding:11px 12px;white-space:pre-wrap;word-break:break-all;font-size:13px;line-height:1.6;min-height:44px;margin-top:8px}
.builder{margin-top:12px;border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:var(--panel2)}
.builder-head{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline}
.builder-head b{font-size:14px}
.builder .src{color:var(--muted);font-size:12px}
.field-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:10px}
.field-row{display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap;background:var(--panel);border:1px solid var(--line);border-radius:9px;padding:8px;min-width:0}
.field-row .field-label{flex:1 1 calc(100% - 44px);min-width:0;line-height:1.4;padding-top:5px}
.field-row .field-label b{word-break:break-all}
.field-row .field-label span{display:block;color:var(--muted);font-size:12px;margin-top:1px}
.field-row input,.field-row select{flex:1 1 100%;min-width:0;width:100%;background:var(--panel2);border:1px solid var(--line);border-radius:9px;color:var(--ink);padding:8px 10px;min-height:38px;font:inherit}
.field-row input[aria-invalid="true"],.field-row select[aria-invalid="true"]{border-color:var(--bad)}
/* 702 structured key/value entry */
.cfg702{flex:1 1 100%;min-width:0;display:grid;gap:6px}
.cfg-lab{display:grid;gap:3px;font-size:12px;color:var(--muted);font-weight:600;min-width:0}
.cfg-row{display:grid;grid-template-columns:82px minmax(0,1fr);gap:6px}
.cfg-coords{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.cfg-hint{color:var(--muted);font-size:12px;line-height:1.45;margin:0}
.cfg-preview{font-size:12.5px;margin:0;color:var(--accent);word-break:break-all;background:var(--accent-soft);border-radius:7px;padding:5px 8px}
.cfg-error{color:var(--bad);font-size:12.5px;margin:0}
.cfg-error:empty{display:none}
details.cfg-advanced summary{font-size:12.5px;color:var(--accent);min-height:34px}
.cfg-advanced input{margin:2px 0 6px}
.field-remove{flex:0 0 auto;width:36px;height:36px;border-radius:8px;border:1px solid var(--line);background:var(--panel2);cursor:pointer;font-size:16px;line-height:1}
.field-add{margin-top:10px}
details.field-add summary{font-size:13px;color:var(--accent);min-height:36px}
.field-add-label{font-size:13px;font-weight:700;color:var(--muted)}
.field-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.field-chip{min-height:34px;padding:4px 10px;border-radius:999px;border:1px dashed var(--line);background:var(--panel);cursor:pointer;font-size:13px;word-break:break-all}
.field-chip:hover{border-color:var(--accent);color:var(--accent)}
.field-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.field-actions .count{margin-left:auto}
.builder-row,.lang-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}
.builder-row select,.lang-row select{min-height:36px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);padding:4px 8px;font:inherit}
.builder .output{margin-top:10px}
.builder .msg{margin-top:6px}
details{scroll-margin-top:84px}
details summary{min-height:42px;display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:700;flex-wrap:wrap}
details.longex summary{font-size:14px;color:var(--accent);min-height:38px}
details.fields{margin-top:10px}
details.fields>summary{flex-wrap:nowrap;min-height:44px;padding:7px 12px;border:1px solid var(--line);border-radius:9px;background:var(--panel2);color:var(--ink);font-size:14px;list-style:none}
details.fields>summary::-webkit-details-marker{display:none}
details.fields>summary:hover{border-color:var(--accent)}
details.fields>summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fields-chev{flex:0 0 auto;color:var(--accent);transition:transform .15s ease}
details.fields[open]>summary .fields-chev{transform:rotate(90deg)}
.fields-count{flex:0 0 auto;font-weight:800;white-space:nowrap}
.fields-keys{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-weight:500;font-size:13px}
.fields-hint{flex:0 0 auto;color:var(--accent);font-size:13px}
.fields-hint::after{content:"展开"}
details.fields[open]>summary .fields-hint::after{content:"收起"}
@media (max-width:560px){
 details.fields>summary{padding:7px 10px;gap:6px}
 .fields-count-label{display:none}
 .fields-count{font-size:13px}
 .fields-keys{font-size:12px}
}
@media (prefers-reduced-motion:reduce){.fields-chev,.head-toggle span{transition:none}}
.group-desc{color:var(--muted);font-size:14px;margin:0 0 6px}
details.opt{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:2px 14px;margin-bottom:8px}
details.opt>summary .code{color:var(--accent);font-weight:800;font-size:16px}
details.opt>summary .ttl{font-weight:700}
details.opt>summary .meta{margin-left:auto;color:var(--muted);font-size:12px;font-weight:600}
.opt-body{padding:2px 0 14px}
.appl{color:var(--muted);font-size:13px;margin:0 0 8px}
details.appendix{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:4px 18px;margin-bottom:10px}
details.appendix>summary{font-size:16px}
.appendix-body{padding:2px 0 16px}
.example-block{border-top:1px solid var(--line);padding-top:6px;margin-top:14px}
.example-block:first-child{border-top:0;margin-top:0}
.example-fig{margin:14px 0 0}
.example-fig a{display:block}
.example-fig img{width:100%;height:auto;display:block;border:1px solid var(--line);border-radius:10px;background:#fff}
.example-fig figcaption{color:var(--muted);font-size:13px;margin-top:8px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.tool{border:1px solid var(--line);border-radius:10px;padding:14px;margin-bottom:14px}
.tool h3{margin-top:0}
label.flabel{display:block;font-weight:700;margin:0 0 6px;font-size:14px}
textarea,input[type="text"],input[type="number"]{width:100%;background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:10px 12px;min-height:42px}
.bar .search input[type="text"]{border:0;background:transparent;padding:0}
textarea{resize:vertical}
.btn{background:var(--accent);color:var(--accent-ink);border:1px solid var(--accent);border-radius:9px;padding:8px 16px;font-weight:700;cursor:pointer;min-height:40px}
.btn.ghost{background:var(--panel);color:var(--ink);border-color:var(--line)}
a.btn{text-decoration:none;display:inline-flex;align-items:center}
.btnrow{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}
.msg{font-size:13px;margin-top:8px}.msg:empty{display:none}.msg.ok{color:var(--ok)}.msg.bad{color:var(--bad)}
/* bitmap fields: toggle chips grouped by system, full builder width */
.field-row.bitmap-row{grid-column:1/-1}
.field-row .field-label .bitmap-tag{display:inline-flex;margin-top:4px;background:var(--warn-soft);color:var(--warn)}
.bitmap{flex:1 1 100%;min-width:0}
.bitmap-summary{font-size:13px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:7px 10px;word-break:break-all}
.bitmap-panel .bitmap-summary{background:var(--panel)}
.bitmap-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
.bitmap-actions .copy-btn{min-height:34px}
.bitmap-hint{color:var(--muted);font-size:12px}
.bitmap-groups{display:grid;gap:8px;margin-top:10px}
.bitmap-group{display:flex;gap:10px;align-items:flex-start}
.bitmap-group-label{flex:0 0 54px;font-weight:700;font-size:12px;color:var(--muted);padding-top:9px}
.bitmap-chips{display:flex;flex-wrap:wrap;gap:6px;flex:1;min-width:0}
.bit-chip{display:inline-flex;align-items:baseline;gap:6px;min-height:38px;padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--panel2);cursor:pointer;line-height:1.3;text-align:left;transition:background .12s,border-color .12s,transform .06s}
.bit-chip small{color:var(--muted);font-size:11px;white-space:nowrap}
.bit-chip:hover{border-color:var(--accent)}
.bit-chip:active{transform:scale(.96)}
.bit-chip:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.bit-chip[aria-pressed="true"],.bit-chip[data-on="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.bit-chip[aria-pressed="true"] small,.bit-chip[data-on="true"] small{color:var(--accent-ink);opacity:.85}
.bit-chip.reserved{border-style:dashed;opacity:.65}
.bit-chip.unknown{border-style:dashed;opacity:.7}
.bitmap-note{color:var(--muted);font-size:12px;margin:8px 0 0}
details.bitmap-num{margin-top:10px}
details.bitmap-num summary{font-size:13px;color:var(--accent);min-height:36px}
details.bitmap-num input{max-width:280px;margin-top:4px}
.bitmap-error{color:var(--bad);font-size:13px;margin-top:6px}
.bitmap-error:empty{display:none}
.bitmap-readonly{margin-top:14px}
.bitmap-readonly h4{margin:0 0 8px;font-size:14px}
.bitmap-panel{border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:var(--panel2);margin-bottom:10px;scroll-margin-top:84px}
.bitmap-panel-head{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;margin-bottom:8px}
.bitmap-panel-head span{color:var(--muted);font-size:13px}
.bitmap-panel-head .tag{color:var(--accent);background:var(--accent-soft)}
.bitmap-parse-summary{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}
.bitmap-parse-summary label{display:inline-flex;align-items:center;gap:6px}
.bitmap-parse-summary input{width:auto;min-height:34px;padding:5px 8px;border-radius:7px;background:var(--panel2)}
.bitmap-parse-summary input.bitmap-parse-dec{width:118px}
.bitmap-parse-summary input.bitmap-parse-hex{width:108px}
.bitmap-parse-summary input.bitmap-parse-raw{width:104px;letter-spacing:2px}
.bitmap-parse-summary input[aria-invalid="true"]{border-color:var(--bad)}
.bitmap-parse-state{color:var(--muted);font-size:12px}
.bitmap-parse-state.modified{color:var(--warn);font-weight:700}
.bitmap-parse-error{color:var(--bad);font-size:13px;margin-top:6px}
.bitmap-parse-error:empty{display:none}
.callout{border:1px solid var(--line);background:var(--warn-soft);border-radius:10px;padding:12px 14px;margin:12px 0}
.callout b{color:var(--warn)}
.hidden{display:none!important}
.empty{border:1px dashed var(--line);border-radius:12px;padding:24px;text-align:center;color:var(--muted);margin-top:16px}
footer{color:var(--muted);font-size:13px;border-top:1px solid var(--line);padding-top:16px;margin-top:40px}
.back-to-top{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));z-index:30;width:52px;height:52px;border-radius:50%;border:1px solid var(--accent);background:var(--accent);color:var(--accent-ink);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.back-to-top[hidden]{display:none}
@keyframes back-to-top-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.back-to-top.show{animation:back-to-top-in .18s ease-out}
.back-to-top:hover{filter:brightness(1.08)}
.back-to-top:active{transform:scale(.94)}
.back-to-top:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.back-to-top svg{width:24px;height:24px;display:block}
@media (prefers-reduced-motion:reduce){.back-to-top.show{animation:none}}
@media (max-width:700px){
 .field-list{grid-template-columns:repeat(2,minmax(0,1fr))}
 section,.cmd,details,.bitmap-panel{scroll-margin-top:132px}
 .grid2{grid-template-columns:1fr}
 .kv{grid-template-columns:1fr;gap:2px}.kv dd{margin-bottom:8px}
 table.responsive thead{display:none}
 table.responsive,table.responsive tbody,table.responsive tr,table.responsive td{display:block;width:100%}
 table.responsive tr{border-bottom:1px solid var(--line);padding:8px 2px}
 table.responsive td{border:0;padding:2px 4px}
 table.responsive td[data-label]::before{content:attr(data-label);display:inline-block;min-width:52px;color:var(--muted);font-size:12px;font-weight:700}
 .frame div{min-width:calc(50%)}.frame .f4{min-width:100%}
 details.opt>summary .meta{margin-left:0}
}
@media (max-width:700px){.bitmap-group{flex-direction:column;gap:4px}.bitmap-group-label{flex:none;padding-top:0}}
@media (max-width:700px){.field-row.cfg-row702{grid-column:1/-1}}
@media (max-width:360px){.field-list{grid-template-columns:minmax(0,1fr)}}
@media print{.bar,.back-to-top,.copy-btn,.btnrow,.field-add,.field-actions,.field-remove,.lang-row,.bitmap-actions,details.bitmap-num,.remark-toggle,.head-toggle{display:none}body{background:#fff}details.opt,details.appendix{border:0}details.fields:not([open])>*:not(summary){display:block}.remark-long:not(.expanded) .remark-extra{display:block}.remark-long:not(.expanded) .remark-groups>.remark-group{display:flex}.remark-long:not(.expanded) .remark-items.grid>.remark-chip{display:inline-flex}details.note-frame-long:not([open])>code{display:block}}

/* collapsible example frames + bitmap panels: summary line only by default
   (builder packed frame / call code start open), copy stays in the summary */
details.example-fold{margin-top:10px}
.example-fold-head,.bitmap-fold-head{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;cursor:pointer;list-style:none;min-height:38px;padding:4px 2px}
.example-fold-head::-webkit-details-marker,.bitmap-fold-head::-webkit-details-marker{display:none}
.example-fold-head::before,.bitmap-fold-head::before{content:'▸';flex:0 0 auto;color:var(--accent);font-weight:800}
details.example-fold[open]>.example-fold-head::before,details.bitmap-fold[open]>.bitmap-fold-head::before{content:'▾'}
.example-fold-title{font-size:13px;font-weight:700;color:var(--muted)}
.example-fold-meta{font-size:12px;color:var(--muted)}
.example-fold-head .copy-btn{margin-left:auto;min-height:32px;padding:2px 10px;font-size:12px}
.example-fold .output{margin-top:6px}
details.example-fold.search-hit,details.bitmap-fold.search-hit{outline:2px solid var(--accent);outline-offset:2px;border-radius:10px}
.bitmap-fold-head span{color:var(--muted);font-size:13px}
.bitmap-fold-head .tag{color:var(--accent);background:var(--accent-soft)}
.bitmap-fold-head .bitmap-summary{background:none;border:0;padding:0;font-size:12.5px}
.bitmap-fold-value{font-size:12.5px}
details.bitmap-fold[open] .bitmap-fold-value{display:none}
.bitmap-fold-state{font-size:12px;color:var(--warn);font-weight:700}
.bitmap-fold-state:empty{display:none}
.bitmap-panel .bitmap-fold-body{margin-top:8px}
@media print{details.example-fold:not([open])>.output{display:block}details.bitmap-fold:not([open])>.bitmap-fold-body{display:block}}

.title-row{display:flex;flex-wrap:wrap;align-items:center;gap:10px 16px}
.title-row h1{margin:0}
.md-download{flex:0 0 auto}
.md-download-row{margin-top:16px}
#md-download-msg{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:90;background:#16202a;color:#e6edf2;border-radius:11px;padding:10px 16px;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:92vw;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s}
#md-download-msg.show{opacity:1}
`,Pb=`
<button type="button" id="menu-btn" class="menu-btn" aria-label="打开导航栏" aria-controls="sidebar" aria-expanded="false" title="打开导航栏"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<div class="sidebar-backdrop" id="sidebar-backdrop" hidden></div>
<div class="layout">
<aside class="sidebar" id="sidebar" aria-label="左侧导航栏">
 <div class="side-top">
  <span class="side-title">目录</span>
  <button type="button" id="sidebar-toggle" aria-label="折叠导航栏" aria-controls="side-nav" aria-expanded="true" title="折叠导航栏"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button>
 </div>
 <nav class="side-nav" id="side-nav" aria-label="协议目录">
  <div class="rail-nav" aria-label="折叠状态快捷导航">
   <a href="#access" data-rail title="接入" aria-label="接入">接</a>
   <a href="#core" data-rail title="必要命令" aria-label="必要命令">必</a>
   <a href="#optional" data-rail title="按需命令" aria-label="按需命令">按</a>
   <a href="#appendix" data-rail title="示例与附录" aria-label="示例与附录">附</a>
  </div>
  <div class="side-groups">
   <div class="side-group" data-group="access">
    <button type="button" class="side-group-head" aria-expanded="true"><span class="side-group-name">接入</span><span class="side-chev" aria-hidden="true">▾</span></button>
    <div class="side-group-body">
     <a class="side-link" href="#udp-client"><span class="side-name">UDP 客户端（2.0）</span></a>
     <a class="side-link" href="#access"><span class="side-name">接入与帧格式</span></a>
     <a class="side-link" href="#access-pack"><span class="side-name">组包接口（主流语言）</span></a>
     <a class="side-link" href="#access-flow"><span class="side-name">最小流程</span></a>
    </div>
   </div>
   <div class="side-group" data-group="core">
    <button type="button" class="side-group-head" aria-expanded="true"><span class="side-group-name">必要命令</span><span class="side-count">9</span><span class="side-chev" aria-hidden="true">▾</span></button>
    <div class="side-group-body" id="side-core"></div>
   </div>
   <div class="side-group" data-group="optional">
    <button type="button" class="side-group-head" aria-expanded="true"><span class="side-group-name">按需命令</span><span class="side-count">70</span><span class="side-chev" aria-hidden="true">▾</span></button>
    <div class="side-group-body" id="side-opt"></div>
   </div>
   <div class="side-group" data-group="appendix">
    <button type="button" class="side-group-head" aria-expanded="true"><span class="side-group-name">示例与附录</span><span class="side-count">5</span><span class="side-chev" aria-hidden="true">▾</span></button>
    <div class="side-group-body">
     <a class="side-link overview" href="#appendix"><span class="side-name">示例与附录总览</span></a>
     <a class="side-link" href="#examples"><span class="side-name">开发示例流程图（2 张）</span></a>
     <a class="side-link" href="#tools"><span class="side-name">帧组包 / 解析工具</span></a>
     <a class="side-link" href="#bitmap-entry"><span class="side-name">位图解析入口</span></a>
     <a class="side-link" href="#analysis"><span class="side-name">冲突与实现风险（原文核对）</span></a>
     <a class="side-link" href="#revisions"><span class="side-name">修订记录（49 条，V4.9 最新）</span></a>
    </div>
   </div>
  </div>
 </nav>
</aside>
<div class="wrap">
<header>
 <p class="kicker">B4 版 · V4.9 · UDP + JSON · 2.0 客户端版</p>
 <div class="title-row"><h1>必要协议</h1><button type="button" class="btn md-download" data-md-download>下载协议 .md</button></div>
 <p class="lede">默认只展开接入方式与 9 条核心命令；其余 70 条按功能分组收起（共 79 条、576 个字段；有通用编号的只按通用编号展示，产品专用编号见各条别名注），开发者按需展开或搜索。适用：便携式 04B1 / 04A3 / 04C3，信号源 SS02B4 / SS02C6 / 02D8 / 04D4（固件版本见附录）。</p>
</header>

<div class="bar">
 <div class="bar-row">
  <div class="search" role="search"><span aria-hidden="true">⌕</span><input id="q" type="text" placeholder="搜索全部命令：编号 / 名称 / 字段，如 744、iGeofenceTxSta" aria-label="搜索全部命令"></div>
  <span class="count" id="count"></span>
 </div>
</div>

<main>
<section id="access">
 <h2>接入与帧格式</h2>
 <p class="sec-desc">上位机与设备经 UDP 交换 JSON 报文（ASCII）。先通这条链路，再谈功能。</p>
 <div class="panel">
  <dl class="kv">
   <dt>设备接收</dt><dd>UDP <b class="mono">9099</b>（固定），上电即绑定</dd>
   <dt>上位机接收</dt><dd>推荐 <b class="mono">9098</b>；在 619 登录中把接收 IP / 端口告诉设备，600 心跳与反馈发到这里</dd>
   <dt>心跳</dt><dd>619 后设备默认每 <b>1 s</b> 上报 600（周期可用 615 改为 1–30 s）</dd>
   <dt>广播发现</dt><dd>UDP <b class="mono">9999</b> 广播 632 查网络配置（不在同一网段时用）</dd>
  </dl>
  <div class="frame mono">
   <div class="f1"><b>FF</b><span>协议头（2 位）</span></div>
   <div class="f2"><b>0052</b><span>长度（4 位十进制）= JSON 体字节数</span></div>
   <div class="f3"><b>601</b><span>命令编号（3 位）</span></div>
   <div class="f4"><b style="font-size:14px">{"dbLon":104.0759937,"dbLat":30.5611823,"dbAlt":500}</b><span>协议体：JSON 字符串</span></div>
  </div>
  <ul class="tight">
   <li>完整帧：<code>FF0052601{"dbLon":104.0759937,"dbLat":30.5611823,"dbAlt":500}</code></li>
   <li>JSON 体超过 <b>1200 字节</b>拆成多个包，每包同格式组包（无分包序号，接收端按命令编号拼接）。</li>
   <li>反馈编号 = 下发编号 <b>+50</b>（601 → 651），看 <code>iState</code>：0 失败 / 1 成功 / 2 不支持。设置与查询命令卡片顶部都直接标出反馈编号并可点击跳转，组包区下方给出反馈示例报文，不用自己算；例外：636 查心跳，反馈仍是 600（不是 686）；有通用编号的命令只按通用编号展示（如 736 → 786、737 → 787），产品专用编号见各条别名注，搜旧编号也能定位。</li>
   <li>字段名大小写按原文发送（如 <code>sDevNum</code>、<code>dbLon</code>）；长度按实际字节数计算，不要照抄示例帧头（原文有 3 例帧长写错）。</li>
  </ul>
  <h3 id="access-pack">组包接口（主流语言）</h3>
  <p class="sec-desc" style="margin-bottom:0">选语言查看组包函数；每条下发命令的组包区可选字段：有明确取值的字段直接下拉选择、位图字段按频点点选、其余改值，空字段不组包，实时重组帧并用同一语言生成调用代码，切换一处全页同步。协议体超过 1200 字节时组包区会提示拆包。</p>
  <div class="lang-row">
   <label for="lang-global"><b>调用语言</b></label>
   <select id="lang-global">
    <option value="python" selected>Python</option>
    <option value="c">C</option>
    <option value="cpp">C++</option>
    <option value="csharp">C#</option>
    <option value="java">Java</option>
    <option value="go">Go</option>
    <option value="javascript">JavaScript (Node.js)</option>
    <option value="rust">Rust</option>
   </select>
   <button type="button" class="copy-btn" id="helper-copy">复制组包函数</button>
  </div>
  <div class="output mono" id="helper-out">import json

def build_frame(code, payload):
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return b"FF" + f"{len(body):04d}".encode() + str(code).encode() + body

# 发送到设备 9099：
# sock.sendto(build_frame("601", {"dbLon": 104.0759937, "dbLat": 30.5611823, "dbAlt": 500}), (device_ip, 9099))</div>
  <h3 id="access-flow">最小流程</h3>
  <h4 class="minflow-common-title">共用步骤（便携式、信号源都一样）</h4>
  <ol class="steps">
   <li><a href="#cmd-619-17"><b class="mono">619</b> 登录</a>，写入接收 IP / 端口；可周期续发，防设备重启后中断。</li>
   <li>等 <a href="#cmd-600-0"><b class="mono">600</b> 心跳</a>：<code>iSysSta=2</code> 就绪、<code>iOcxoSta=3</code> 晶振锁定、<code>iProtocol=4</code> 为 B4，再下发控制。<br>建议同时看（仅参考，不满足不拦下发）：发射模式 <code>iEmitMode=0</code> 未发射、授时同步 <code>sTsSyncSta</code> 正常、定点经纬高 <code>dbFixLon/dbFixLat/dbFixAlt</code> 已固定、频率精度 <code>fFreqAccur</code>、温度 <code>fEnvTemp</code>、可用频点 <code>iDevType</code>（设备支持的频点）、频点状态 <code>iFreqSwitchSta</code> / 各频点 <code>sWorkSta</code>、卫星数 <code>iSatNumL1/iSatNumB1I/iSatNumG1/iSatNumE1</code>（各频点 <code>iSatNum</code>）。</li>
  </ol>
  <div class="warn"><b>注意：</b>原文对 619 有两种说法（“登录后才响应控制”与 V2.4 起“只使能心跳”）。稳妥做法：上线先发 619 并周期续发，两种固件都兼容。</div>
  <div class="minflow-split">
   <div class="minflow-branch">
    <h4>便携式流程</h4>
    <p class="minflow-applies">适用：便携式 04B1 / 04A3 / 04C3</p>
    <ol class="steps">
     <li><a href="#cmd-625-23"><b class="mono">625</b> 选择功能并设置诱骗参数</a>（航向引导/定向驱离、圆周运动、迫降、压制干扰；先选模式/功能，再设诱骗参数，再 <code>iSwitchEmit=1</code> 开发射）。</li>
     <li><a href="#cmd-736-41"><b class="mono">736</b> 查询诱骗控制参数</a>（查 625 当前的诱骗控制参数，反馈 <a href="#cmd-786-61"><b class="mono">786</b></a>）。</li>
     <li><a href="#cmd-702-25"><b class="mono">702</b> 设置配置文件（<code>lure_file.txt</code>）参数值操作</a>。</li>
     <li><a href="#cmd-737-42"><b class="mono">737</b> 查询配置文件参数</a>（反馈 <a href="#cmd-787-62"><b class="mono">787</b></a>）。</li>
     <li>运行中持续解析 <a href="#cmd-600-0"><b class="mono">600</b></a>。</li>
     <li>结束先关发射：<a href="#cmd-625-23"><b class="mono">625</b></a> <code>iSwitchEmit=0</code>；按需 <a href="#cmd-620-18"><b class="mono">620</b> 注销</a>。</li>
    </ol>
   </div>
   <div class="minflow-branch minflow-branch--signal">
    <h4>信号源流程</h4>
    <p class="minflow-applies">适用：信号源 SS02B4 / SS02C6 / 02D8 / 04D4</p>
    <ol class="steps">
     <li><a href="#cmd-601-1"><b class="mono">601</b></a> 设位置（经纬高），关信号后主动同步。备注：设备移动即模拟位置变化，读 <a href="#cmd-600-0"><b class="mono">600</b></a> 即可。</li>
     <li><a href="#cmd-602-2"><b class="mono">602</b></a> 先选 <code>iWorkMode</code>（1 诱骗 / 2 干扰 / 3 单载波），再开频点开关（全频点 <code>iSwitch</code> / 单频点二选一）；确认功能看 <a href="#cmd-600-0"><b class="mono">600</b></a> <code>iEmitMode</code> 或 <a href="#cmd-736-41"><b class="mono">736</b></a>（反馈 <a href="#cmd-786-61"><b class="mono">786</b></a>）。</li>
     <li>按需 <a href="#cmd-603-3"><b class="mono">603</b></a> / <a href="#cmd-604-4"><b class="mono">604</b></a>。</li>
     <li><a href="#cmd-625-23"><b class="mono">625</b></a> 默认关闭；<a href="#cmd-702-25"><b class="mono">702</b></a> 设 <code>[file_cfg_sw = 1]</code> 打开，配置走 <code>lure_file.txt</code>。打开后按便携式流程执行（<a href="#cmd-625-23"><b class="mono">625</b></a> 选功能并设置诱骗参数，<a href="#cmd-736-41"><b class="mono">736</b></a> 查、<a href="#cmd-702-25"><b class="mono">702</b></a> 设配置、<a href="#cmd-737-42"><b class="mono">737</b></a> 查配置）。</li>
     <li>运行中解析 <a href="#cmd-600-0"><b class="mono">600</b></a>；结束 <a href="#cmd-602-2"><b class="mono">602</b></a> 关闭，按需 <a href="#cmd-620-18"><b class="mono">620</b></a> 注销。</li>
    </ol>
    <h5 class="minflow-func-title">四个功能快速对照</h5>
    <table class="minflow-func">
     <thead><tr><th>功能</th><th>命令梳理</th></tr></thead>
     <tbody>
      <tr><th scope="row">定向驱离</th><td><a href="#cmd-601-1"><b class="mono">601</b></a> 设诱骗位置 + <a href="#cmd-608-8"><b class="mono">608</b></a> 设速度/方向 + <a href="#cmd-602-2"><b class="mono">602</b></a> 设诱骗模式开发射；按需 <a href="#cmd-603-3"><b class="mono">603</b></a> 衰减 / <a href="#cmd-604-4"><b class="mono">604</b></a> 时延</td></tr>
      <tr><th scope="row">圆周运动</th><td><a href="#cmd-610-10"><b class="mono">610</b></a> 设圆周运动 + <a href="#cmd-602-2"><b class="mono">602</b></a> 设诱骗模式开发射；按需 <a href="#cmd-603-3"><b class="mono">603</b></a> 衰减 / <a href="#cmd-604-4"><b class="mono">604</b></a> 时延</td></tr>
      <tr><th scope="row">迫降功能</th><td><a href="#cmd-601-1"><b class="mono">601</b></a> 把诱骗位置设到禁飞区坐标 + <a href="#cmd-602-2"><b class="mono">602</b></a> 设诱骗模式开发射；按需 <a href="#cmd-603-3"><b class="mono">603</b></a> 衰减 / <a href="#cmd-604-4"><b class="mono">604</b></a> 时延</td></tr>
      <tr><th scope="row">干扰功能</th><td><a href="#cmd-602-2"><b class="mono">602</b></a> 开干扰模式发射；按需 <a href="#cmd-603-3"><b class="mono">603</b></a> 衰减 / <a href="#cmd-604-4"><b class="mono">604</b></a> 时延</td></tr>
     </tbody>
    </table>
    <p class="minflow-func-note">单载波：<a href="#cmd-602-2"><b class="mono">602</b></a> 设单载波模式开发射。</p>
   </div>
  </div>
 </div>
</section>

<section id="core">
 <h2>必要命令（9 条）</h2>
 <p class="sec-desc">接入、状态、位置、发射与反馈都在这里。字段多的只列关键字段，全部字段点开看。</p>
 <div id="core-list"></div>
</section>

<section id="optional">
 <h2>按需命令（70 条）</h2>
 <p class="sec-desc">不用的不用看。按功能分组收起，点开一条看字段；也可以直接在上方搜索编号或字段名。</p>
 <div id="opt-list"></div>
</section>
<div class="empty hidden" id="no-result">没有匹配的命令。换一个编号、字段名或关键词试试。</div>

<section id="appendix">
 <h2>示例与附录</h2>
 <p class="sec-desc">流程图示例、通用帧工具与位图解析入口、冲突风险与修订记录。帧格式与端口见<a href="#access">接入与帧格式</a>，适用产品见页首；固件要求：04A3 ≥ V2.1.05、SS02B4 / SS02C6 ≥ V0.6.37，其余型号 ALL。</p>

 <details class="appendix" id="examples">
  <summary>开发示例流程图（2 张）</summary>
  <div class="appendix-body">
 <div class="example-block">
  <h3 style="margin-top:0">示例一：便携式诱骗配置汇总开发流程图（625 控制）</h3>
  <ul class="tight">
   <li><a href="#cmd-619-17">619 登录</a>后以 <a href="#cmd-600-0">600 心跳</a>判定就绪，按需 <a href="#cmd-739-53">739→789</a> 补齐逐频点状态、<a href="#cmd-736-41">736</a>→<a href="#cmd-786-61">786</a> 补齐诱骗控制状态。</li>
   <li><a href="#cmd-625-23">625</a> 选模式：航向诱导与诱骗模式不可同时生效；<code>iSwitchLureCtrl</code> 2 圆周 / 3 迫降 / 4 压制，速度挡位 3 为坠机档位，谨慎使用。</li>
   <li><a href="#cmd-601-1">601</a> 同步诱骗位置后，625 <code>iSwitchEmit=1</code> 开启发射（分频点由 <code>iSwitchEmitAsType</code> 位图控制）；结束置 0 并确认 600 / 786 显示已关闭。</li>
  </ul>
  <figure class="example-fig">
   <a href="/static/b4/assets/example-portable-625-flow.svg" target="_blank" rel="noopener"><img src="/static/b4/assets/example-portable-625-flow.svg" alt="便携式诱骗配置汇总开发流程图：客户端启动、初始化通信、619 登录、解析 600 心跳、739/789 与 736/786 状态补齐、625 选择航向诱导或圆周/迫降/压制模式、601 同步位置、625 开启发射、运行监控与关闭发射" width="1600" height="1900" loading="lazy"></a>
   <figcaption>点击图片放大查看。</figcaption>
  </figure>
  <div class="btnrow"><a class="btn ghost" href="/static/b4/assets/example-portable-625-flow.svg" download="便携式诱骗配置汇总开发流程图.svg">下载原 SVG</a></div>
 </div>

 <div class="example-block">
  <h3 style="margin-top:0">示例二：诱骗配置控制平台开发流程图（602 发射开关）</h3>
  <ul class="tight">
   <li><a href="#cmd-619-17">619 登录</a>后解析 <a href="#cmd-600-0">600 心跳</a>（<code>iOcxoSta=3</code> 且 <code>iSysSta=2</code> 为就绪），<a href="#cmd-602-2">602</a> 先关发射，再 <a href="#cmd-601-1">601</a> 同步位置；星历有效（<code>sWorkSta</code> 的 B2 = 0）才继续配置。</li>
   <li>三模式配置链：定向驱离 601→604→603→608；坠机（盘旋）601→604→603→610；禁飞区（定点）601→604→603。配置完 602 开启发射，结束 602 关闭。</li>
   <li>参数要点：604 时延（ns）= 距离（m）×（-3.3 ns/m）；603 无环境影响时衰减可设 0 dB，接功放时取功放允许的最小衰减并保持线性区；610 圆周速度上限不超过 30 m/s（无人机典型飞行速度小于 20 m/s）。</li>
   <li>定位同步：设备静止时上电记录一次位置；移动时关发射、重定位后再更新。</li>
  </ul>
  <figure class="example-fig">
   <a href="/static/b4/assets/example-control-platform-flow.svg" target="_blank" rel="noopener"><img src="/static/b4/assets/example-control-platform-flow.svg" alt="诱骗配置控制平台开发流程图：无雷达配合方式上电启动、初始化通信、619 登录、解析 600 心跳、602 关闭发射、判断设备就绪、601 同步位置、判断星历有效、按定向驱离/坠机盘旋/禁飞区模式配置 601/604/603/608/610、602 开启发射、运行监控与关闭发射，附状态与频点说明、定位同步原则、配置参数说明" width="1700" height="2550" loading="lazy"></a>
   <figcaption>点击图片放大查看。</figcaption>
  </figure>
  <div class="btnrow"><a class="btn ghost" href="/static/b4/assets/example-control-platform-flow.svg" download="诱骗配置控制平台开发流程图.svg">下载原 SVG</a></div>
 </div>
  </div>
 </details>

 <details class="appendix" id="tools">
  <summary>帧组包 / 解析工具</summary>
  <div class="appendix-body">
   <p class="sec-desc">通用工具，不连接设备；单条命令的组包见各命令下方的示例与组包。</p>
<div class="grid2">
  <div class="tool">
   <h3 style="margin-top:0">组包：命令 + JSON → 帧</h3>
   <label class="flabel" for="b-code">命令编号（3 位）</label>
   <input id="b-code" type="text" inputmode="numeric" maxlength="3" placeholder="如 601">
   <label class="flabel" for="b-json" style="margin-top:12px">JSON 协议体</label>
   <textarea id="b-json" rows="4" class="mono" placeholder="粘贴或输入 JSON 协议体"></textarea>
   <div class="btnrow"><button class="btn" id="b-build">生成帧</button><button class="btn ghost" id="b-copy">复制结果</button></div>
   <div class="output mono hidden" id="b-out" aria-live="polite"></div>
   <div class="msg" id="b-msg"></div>
  </div>
  <div class="tool">
   <h3 style="margin-top:0">解析：帧 → 命令 + JSON</h3>
   <label class="flabel" for="p-frame">粘贴完整帧</label>
   <textarea id="p-frame" rows="4" class="mono" placeholder="粘贴完整帧"></textarea>
   <div class="btnrow"><button class="btn" id="p-parse">解析</button></div>
   <div class="output mono hidden" id="p-out" aria-live="polite"></div>
   <div class="msg" id="p-msg"></div>
  </div>
</div>
  </div>
 </details>

 <details class="appendix" id="bitmap-entry">
  <summary>位图解析入口</summary>
  <div class="appendix-body">
   <p class="sec-desc">频点位图只在命令内解析 / 点选，此处只给入口。</p>
   <ul class="tight">
    <li><a href="#cmd-600-0"><b class="mono">600</b> 心跳</a>：<a href="#bitmap-0-iDevType"><code>iDevType</code></a> / <a href="#bitmap-0-iFreqSwitchSta"><code>iFreqSwitchSta</code></a> / <a href="#bitmap-0-sTsSyncSta"><code>sTsSyncSta</code></a> / <a href="#bitmap-0-iEmitMode"><code>iEmitMode</code></a> / <a href="#bitmap-0-sWorkStaL1"><code>sWorkStaL1</code></a> / <a href="#bitmap-0-sWorkStaB1I"><code>sWorkStaB1I</code></a> / <a href="#bitmap-0-sWorkStaG1"><code>sWorkStaG1</code></a> / <a href="#bitmap-0-sWorkStaE1"><code>sWorkStaE1</code></a> 可点击解析。</li>
    <li><a href="#cmd-625-23"><b class="mono">625</b></a>：<code>iSwitchEmitAsType</code> 分频点点选（便携式产品）。</li>
    <li><a href="#cmd-628-27"><b class="mono">628</b></a>：<code>iFreqSignalEn</code> 点选（原文未定义的 Bit7 / Bit15 / Bit18 不出现）。</li>
   </ul>
  </div>
 </details>

 <details class="appendix" id="analysis">
  <summary>冲突与实现风险（原文核对）</summary>
  <div class="appendix-body">
   <p class="sec-desc">通读原文核对出的口径冲突与易踩坑点；涉及固件实际行为处请以设备实测为准。</p>
<div class="plain-block"><table class="responsive">
  <thead><tr><th>问题</th><th>原文情况</th><th>建议</th></tr></thead>
  <tbody>
   <tr><td data-label="问题"><b>编号复用</b></td><td data-label="原文">626 同时是 GAL 星历加注（信号源）与配置文件参数设置（便携式，通用号 702）；634 同时是查询诱骗控制参数（信号源）与查询配置文件参数（便携式，通用号 737）；反馈 684 同理复用。633/634/736、683/684/786 为同一功能的三套编号。</td><td data-label="建议">按产品类型分发；新开发优先用通用编号 702/703/736/737/786/787，避免歧义。网页版已按通用编号合并展示，产品专用编号见各条别名注。</td></tr>
   <tr><td data-label="问题"><b>619 登录语义矛盾</b></td><td data-label="原文">第 2 章称「只有接收到登录报文后设备才会响应其它控制指令」；但 619 备注与 V2.4 修订称 619「仅使能周期发送心跳，不再作为其它指令的使能」。</td><td data-label="建议">以较新的 V2.4 口径为准：619 只决定心跳回送地址；但上线前仍先发 619 并周期续发，兼容两种固件行为。</td></tr>
   <tr><td data-label="问题"><b>示例帧长错误</b></td><td data-label="原文">全文 89 个示例帧中 86 个长度字段正确；655（标 51，实 41）、681（标 135，实 141）、781（标 252，实 242）三例长度与 JSON 体字节数不符。</td><td data-label="建议">发送端一律按实际字节数重算长度，不要照抄示例帧头；接收端对长度不符的帧做容错或丢弃并记录。</td></tr>
   <tr><td data-label="问题"><b>分包规则与示例冲突</b></td><td data-label="原文">规则称超过 1200 字节须拆包，但 600 心跳示例长 1205、685 示例长 1537，均以单帧给出；且分包无序号/总数/结束标志。</td><td data-label="建议">接收端按 UDP 数据报逐个解析、不要假设 ≤1200；对同命令连续分片按 JSON 拼接并以可解析为准。</td></tr>
   <tr><td data-label="问题"><b>JSON 大小写</b></td><td data-label="原文">第 2 章称「Json 字符可不区分大小写」，与 JSON 标准及字段命名（如 sDevNum、dbLon）相悖。</td><td data-label="建议">发送严格按字段原大小写；接收解析做大小写不敏感匹配以兼容设备回送。</td></tr>
   <tr><td data-label="问题"><b>600 示例与字段表不一致</b></td><td data-label="原文">示例含字段表未定义的 iWorkMode，且缺 sHWVer、iDecepMode、iLowPowerSw 等 V4.5–V4.8 新增字段。</td><td data-label="建议">心跳解析全部字段按可选处理，缺失不报错；以字段表为全集、示例仅作格式参考。</td></tr>
   <tr><td data-label="问题"><b>字段标注笔误</b></td><td data-label="原文">603 中 fAttenGLOL2OC 标注为「GPS-L2OC」；604 中 fDelayG3 标注为「GPS-G3」；626 GAL 的 IODnav 行字段名写为 IODC；625 的 iSwitchHeadingCtrl 备注与字段名语义不完全对应。</td><td data-label="建议">以字段名（JSON key）为准编程，中文标注仅作参考；GAL 星历加注前与固件确认 IODC/IODnav 实际 key。</td></tr>
   <tr><td data-label="问题"><b>621 屏蔽开关语义</b></td><td data-label="原文">iSwitch 备注既写 0 关/1 开，又写「一直为 1，作为标识」，且实际开关经 602 发射开关控制。</td><td data-label="建议">按备注后半句实现：621 只做功能选择（iSwitch=1），启停走 602，并实测确认。</td></tr>
   <tr><td data-label="问题"><b>编号空缺</b></td><td data-label="原文">616、618、639–699、710–730 等编号未定义；702/703 在原文只在 626/624 条目内以通用编号形式出现，无独立章节。</td><td data-label="建议">空缺编号不要自行占用；用到 702/703 时参照本页 702 配置文件 / 703 升级条目的字段表。</td></tr>
  </tbody></table></div>
 <div class="callout"><b>接入顺序建议：</b>广播 632 发现设备（可选）→ 发 619 登录并周期续发 → 以 600 心跳确认 iProtocol=4、iDevType 可用频点与 iSysSta 状态 → 下发控制命令并等待 +50 反馈（iState=1）→ 发射类操作前确认 705 超时保护模式，巡检模式下周期发 706 心跳防自动关发射。</div>

  </div>
 </details>

 <details class="appendix" id="revisions">
  <summary>修订记录（49 条，V4.9 最新）</summary>
  <div class="appendix-body">
   <p class="sec-desc">最新在前。</p>
<div class="plain-block">
  
   <table class="responsive"><thead><tr><th>修订日期</th><th>版本</th><th>说明</th><th>修订人</th></tr></thead><tbody><tr><td class="mono">2026-12-03</td><td class="mono strong">V4.9</td><td class="pre">1.新增744/794指令，查询/反馈电子围栏状态信息</td><td>wangxb</td></tr><tr><td class="mono">2026-11-2</td><td class="mono strong">V4.8</td><td class="pre">1.增加709指令，设置诱骗模式
2. 心跳巡检600指令中增加诱骗模式状态字段”iDecepMode”</td><td>wangxb</td></tr><tr><td class="mono">2026-10-29</td><td class="mono strong">V4.7</td><td class="pre">1.增加708指令，设置协议版本类型
2.624版本升级控制指令增加字段“sFpgaUpdate”，对fpga升级进行控制</td><td>wangxb</td></tr><tr><td class="mono">2026-9-15</td><td class="mono strong">V4.6</td><td class="pre">1. 增加707指令，设置开关低功耗
2.心跳巡检600指令中增加低功耗模式开关状态字段”iLowPowerSw”</td><td>wangxb</td></tr><tr><td class="mono">2026-8-28</td><td class="mono strong">V4.5</td><td class="pre">1.心跳巡检600指令中增加硬件信息字段”sHWVer”
2.增加查询运动模式指令743和反馈指令793</td><td>wangxb</td></tr><tr><td class="mono">2026-8-7</td><td class="mono strong">V4.4</td><td class="pre">1.修改704指令的字段“iCircleM0veDir”为“iCircleMoveDir”
2.修改600心跳巡检的字段频点开关状态“iFreqSwitchSta”的Bit10:BDS-E5A Bit11:BDS-E5B为Bit10:GAL-E5A Bit11:GAL-E5B</td><td>wangxb</td></tr><tr><td class="mono">2026-7-22</td><td class="mono strong">V4.3</td><td class="pre">1.增加742/792指令，查询实时星历和推算星历信息</td><td>wangxb</td></tr><tr><td class="mono">2026-7-20</td><td class="mono strong">V4.2</td><td class="pre">1.704指令添加“fHeadMoveAngle”和“iCircleDir”两个字段</td><td>wangxb</td></tr><tr><td class="mono">2026-7-14</td><td class="mono strong">V4.1</td><td class="pre">1.添加741/791指令
2.指令782增加接收机通信状态字段</td><td>wangxb</td></tr><tr><td class="mono">2026-5-28</td><td class="mono strong">V4.0</td><td class="pre">1.修改600/602/603/604/739/788/789/790指令中部分字段中对GPS_L1P/GPS_L2P与GLO-L1OC/GLO-L2OC的顺序
2.删除602/603/604指令中同一字段的双重定义</td><td>wangxb</td></tr><tr><td class="mono">2026-5-7</td><td class="mono strong">V3.9</td><td class="pre">1.指令601/602/603增加对频点NAVIC-S、NAVIC-L1、GPS-L1P、GPS-L2P、GLO-L1OC、GLO-L2OC开关，功率衰减配置以及通道时延配置
2.心跳巡检600指令字段iDevType和iFreqSwitchSta添加NAVIC-S、NAVIC-L1、GPS-L1P、GPS-L2P、GLO-L1OC、GLO-L2OC频点
3.查询频点信息739指令添加NAVIC-S、NAVIC-L1、GPS-L1P、GPS-L2P、GLO-L1OC、GLO-L2OC频点信息查询</td><td>wangxb</td></tr><tr><td class="mono">2026-3-17</td><td class="mono strong">V3.8</td><td class="pre">1.将协议适用产品放至封面页
2.指令602/603/604备注只适用于多频点大板卡
3.指令705/706添加注意事项</td><td>wangxb</td></tr><tr><td class="mono">2026-2-11</td><td class="mono strong">V3.7</td><td class="pre">1.修改诱骗发射开关（602），增加G1/G2单载波通道号配置</td><td>wangxb</td></tr><tr><td class="mono">2026-2-2</td><td class="mono strong">V3.6</td><td class="pre">1.修改查询接收机状态命令（782）,字段iWorkSta枚举类型值定义
2.修改设置诱骗设备功率衰减值命令 (603)，取值范围</td><td>wangxb</td></tr><tr><td class="mono">2026-1-28</td><td class="mono strong">V3.5</td><td class="pre">1.删除单载波控制命令（624）
2.心跳巡检发射模式字段修改对应数据含义（600）</td><td>wangxb</td></tr><tr><td class="mono">2026-1-19</td><td class="mono strong">V3.4</td><td class="pre">1.查询诱骗控制参数，命令编码（633）,增加设备朝向角度查询
2.查询频点信息，命令编号（739）,补充完整</td><td>wangxb</td></tr><tr><td class="mono">2026-1-12</td><td class="mono strong">V3.3</td><td class="pre">1.新增4.1章节-协议可适配产品说明</td><td>wangxb</td></tr><tr><td class="mono">2026-1-9</td><td class="mono strong">V3.2</td><td class="pre">1.修改设置配置文件参数值操作，config字段的参数值有true/false改为1/0</td><td>wangxb</td></tr><tr><td class="mono">2026-1-6</td><td class="mono strong">V3.1</td><td class="pre">1.添加发射模式配置（705）和用户端心跳巡检（706）
2.同步定点诱捕相关协议部分（628-630）</td><td>wangxb</td></tr><tr><td class="mono">2025-12-29</td><td class="mono strong">V3.0</td><td class="pre">1. 添加运动模式开关控制(704)</td><td>wangxb</td></tr><tr><td class="mono">2025-11-3</td><td class="mono strong">V2.9</td><td class="pre">1. 添加B4协议</td><td>wangxb</td></tr><tr><td class="mono">2025-5-28</td><td class="mono strong">V2.8</td><td class="pre">1. 完善625指令备注说明</td><td>sunj</td></tr><tr><td class="mono">2025-2-24</td><td class="mono strong">V2.7</td><td class="pre">1．增加625指令</td><td>sunj</td></tr><tr><td class="mono">2025-1-7</td><td class="mono strong">V2.6</td><td class="pre">心跳巡检增加协议版本字段，用于适配不同客户协议差别，客户可不用解析</td><td>sunj</td></tr><tr><td class="mono">2024-11-11</td><td class="mono strong">V2.5</td><td class="pre">增加GNSS信号接收开关指令（627）以及心跳增加对应状态</td><td>sunj</td></tr><tr><td class="mono">2024-11-04</td><td class="mono strong">V2.4</td><td class="pre">增加查询心跳巡检指令（636），反馈心跳巡检报文命令编号依旧为600，更新接收端IP（619）不作为使能其它指令控制开发，仅使能周期发送心跳巡检指令
明确外部引脚控制的5个引脚号</td><td>sunj</td></tr><tr><td class="mono">2024-10-31</td><td class="mono strong">V2.3</td><td class="pre">增加查询卫星星座信息指令</td><td>sunj</td></tr><tr><td class="mono">2024-09-06</td><td class="mono strong">V2.2</td><td class="pre">删除特殊圆周运动和诱骗模式及发射控制指令</td><td>sunj</td></tr><tr><td class="mono">2024-07-19</td><td class="mono strong">V2.1</td><td class="pre">1.适配13频点版本
2.完善通信方式章节</td><td>sunj</td></tr><tr><td class="mono">2024-06-21</td><td class="mono strong">V2.0</td><td class="pre">增加伽利略Galileo星历加注功能</td><td>zxf</td></tr><tr><td class="mono">2024-06-18</td><td class="mono strong">V1.9</td><td class="pre">协议关于版本号扩展的字段内容变更</td><td>zxf</td></tr><tr><td class="mono">2024-01-16</td><td class="mono strong">V1.8</td><td class="pre">完善多频点协议</td><td>sunj</td></tr><tr><td class="mono">2023-07-13</td><td class="mono strong">V1.7</td><td class="pre">增加特殊圆周运动
增加单载波控制（目前仅适用无委版本）</td><td>sunj</td></tr><tr><td class="mono">2022-09-16</td><td class="mono strong">V1.6</td><td class="pre">删减无用指令</td><td>sunj</td></tr><tr><td class="mono">2022-03-23</td><td class="mono strong">V1.5</td><td class="pre">增加伽利略控制协议</td><td>sunj</td></tr><tr><td class="mono">2021-08-31</td><td class="mono strong">V1.4</td><td class="pre">增加伽利略接收可用卫星数</td><td>sunj</td></tr><tr><td class="mono">2021-07-22</td><td class="mono strong">V1.3</td><td class="pre">增加外部引脚输出电平控制协议接口</td><td>sunj</td></tr><tr><td class="mono">2021-05-12</td><td class="mono strong">V1.2</td><td class="pre">调整诱骗发射开关及命令反馈内容，将发射总开关拆分为GPS/BDS/GLONASS发射开关</td><td>sunj</td></tr><tr><td class="mono">2021-03-17</td><td class="mono strong">V1.1</td><td class="pre">增加GNSS屏蔽功能(621)，并将其状态增加在心跳巡检状态</td><td>sunj</td></tr><tr><td class="mono">2021-01-11</td><td class="mono strong">V1.0</td><td class="pre">增加更新和清空接收端IP端口操作</td><td>sunj</td></tr><tr><td class="mono">2020-09-09</td><td class="mono strong">V0.9</td><td class="pre">1.增加天线供电开关（617）</td><td>sunj</td></tr><tr><td class="mono">2020-06-01</td><td class="mono strong">V0.8</td><td class="pre">设备心跳巡检增加“设备编号”字段
移除信号链路通断相关内容
增加“唯一标识号”字段用于设备与主机可靠通讯
反馈命令增加“设备编号”字段</td><td>sunj</td></tr><tr><td class="mono">2020-04-30</td><td class="mono strong">V0.7</td><td class="pre">1. 设备心跳巡检指令增加发射控制模式参数，并增加发射控制模式设置指令及反馈</td><td>sunj</td></tr><tr><td class="mono">2020-03-10</td><td class="mono strong">V0.6</td><td class="pre">设备心跳巡检指令增加参数设备类型、最大速度限定值和时间精度
优化设置诱骗设备功率衰减值和通道时延值指令,并兼容之前版本
增加设置心跳巡检发送周期指令
增加查询系统版本信息和网络配置指令</td><td>sunj</td></tr><tr><td class="mono">2020-03-03</td><td class="mono strong">V0.5</td><td class="pre">增加心跳巡检命令中的一些状态
增加设置上电自动发射开关指令</td><td>sunj</td></tr><tr><td class="mono">2020-03-02</td><td class="mono strong">V0.4</td><td class="pre">增加星历加注、轨迹设置和整点授时开关指令等
细分心跳巡检命令中的系统工作状态</td><td>sunj</td></tr><tr><td class="mono">2019-12-23</td><td class="mono strong">V0.3</td><td class="pre">增加设备重启指令</td><td>sunj</td></tr><tr><td class="mono">2019-11-21</td><td class="mono strong">V0.2</td><td class="pre">将心跳巡检命令编号变更为600
改变设置诱骗位置相关字段</td><td>sunj</td></tr><tr><td class="mono">2019-11-18</td><td class="mono strong">V0.1</td><td class="pre">初建</td><td>梁修如/sunj</td></tr></tbody></table>
  
 </div>

  </div>
 </details>
<div class="btnrow md-download-row"><button type="button" class="btn md-download" data-md-download>下载协议 .md</button></div>
</section>
</main>

<footer>来源：B4.docx《导航信号源产品应用开发接口协议（B4版）V4.9》；开发示例两张流程图为另行提供的 SVG 矢量图。字段与示例按原文保留；606 / 607 / 626 示例为真实星历帧，612 原文无示例、按字段表生成，数值须替换为真实数据。核心 / 按需的划分与关键字段提示为整理者归纳。</footer>
</div>
</div>

<button type="button" id="back-to-top" class="back-to-top" hidden aria-label="回到顶部" title="回到顶部"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg></button>

`,Ub=`
var DATA=[{"title": "设备心跳巡检", "codes": ["600"], "appl": "600", "cat": "status", "catlabel": "状态上传", "dir": "设备 → 上位机", "fields": [{"name": "系统工作状态", "field": "iSysSta", "type": "int", "remark": "0---初始化完成；\\n1---设备准备中；\\n2---设备准备就绪；\\n3---设备发射中，未进入整点授时\\n4---预留\\n5---设备发射中，进入整点授时"}, {"name": "时间", "field": "sTime", "type": "string", "remark": "yyyyMMddHHmmssfff\\n注：UTC时间"}, {"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "设备类型", "field": "iDevType", "type": "int", "remark": "将此数值转成U32类型\\n每1bit代表信号频点是否可用：\\nBit为1表示可用，bit为0表示不可用\\nBit0:GPS-L1\\nBit1:BDS-B1I\\nBit2:GLO-G1\\nBit3:GAL-E1\\nBit4:GPS-L2\\nBit5:GLO-G2\\nBit6:GPS-L5\\nBit7:BDS-B2I\\nBit8:BDS-B3I\\nBit9:BDS-B1C\\nBit10:GAL-E5A\\nBit11:GAL-E5B\\nBit12:BDS-B2A\\nBit13:BDS-B2B\\nBit14:GAL-E6\\nBit15:GLO-G3\\nBit16:NAVIC-L5\\nBit17:QZSS-L1CA\\nBit18:QZSS-L1C\\nBit19:QZSS-L2C\\nBit20:QZSS-L5\\nBit21:GPS-L1C\\nBit22:NAVIC-S\\nBit23:NAVIC-L1\\nBit24:GLO-L1OC\\nBit25:GLO-L2OC\\nBit26:GPS-L1P\\nBit27:GPS-L2P\\n举例：当前获取到的值为915，2进制表示为0 0011 1001 0011,则表示设备可以发射GPS-L1、BDS-B1I、GPS-L2、BDS-B2I、BDS-B3I、BDS-B1C"}, {"name": "ARM版本", "field": "sARMVer", "type": "string", "remark": "2.1.04"}, {"name": "FPGA版本", "field": "sFPGAVer", "type": "string", "remark": "2.3.5"}, {"name": "硬件版本", "field": "sHWVer", "type": "string", "remark": "SS02D8\\nSS04C3\\nSS04B1\\nSS04D4"}, {"name": "频点开关状态", "field": "iFreqSwitchSta", "type": "int", "remark": "将此数值转成U32类型\\n每1bit代表信号频点当前开关状态：\\nBit为1表示开，bit为0表示关\\nBit0:GPS-L1\\nBit1:BDS-B1I\\nBit2:GLO-G1\\nBit3:GAL-E1\\nBit4:GPS-L2\\nBit5:GLO-G2\\nBit6:GPS-L5\\nBit7:BDS-B2I\\nBit8:BDS-B3I\\nBit9:BDS-B1C\\nBit10:GAL-E5A\\nBit11:GAL-E5B\\nBit12:BDS-B2A\\nBit13:BDS-B2B\\nBit14:GAL-E6\\nBit15:GLO-G3\\nBit16:NAVIC-L5\\nBit17:QZSS-L1CA\\nBit18:QZSS-L1C\\nBit19:QZSS-L2C\\nBit20:QZSS-L5\\nBit21:GPS-L1C\\nBit22:NAVIC-S\\nBit23:NAVIC-L1\\nBit24:GLO-L1OC\\nBit25:GLO-L2OC\\nBit26:GPS-L1P\\nBit27:GPS-L2P\\n举例：当前获取到的值为15，2进制表示为1111,则表示设备可以发射GPS-L1频点开、BDS-B1I频点开、GLO-G1频点开、GAL-E1频点开"}, {"name": "系统运行时长", "field": "iSysRunTime", "type": "int", "remark": "单位：s"}, {"name": "协议版本", "field": "iProtocol", "type": "int", "remark": "0表示B2多频点协议\\n1表示B2 4频点协议\\n2表示B1多频点协议\\n3表示B1 4频点协议\\n4表示B4协议"}, {"name": "环境温度", "field": "fEnvTemp", "type": "float", "remark": "单位：℃"}, {"name": "授时同步状态字", "field": "sTsSyncSta", "type": "string", "remark": "格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:接收机工作状态\\nB1:接收机定位状态\\nB2:接收机闰秒有效状态\\nB3:时间同步状态\\nB4:保留\\nB5:保留\\nB6:保留\\nB7:接收机天线连接状态"}, {"name": "当前定位位置经度", "field": "dbFixLon", "type": "double", "remark": "正:东经；负:西经；单位:度"}, {"name": "当前定位位置纬度", "field": "dbFixLat", "type": "double", "remark": "正:北纬；负:南纬；单位:度"}, {"name": "当前定位位置高度", "field": "dbFixAlt", "type": "double", "remark": "单位:米"}, {"name": "晶振状态", "field": "iOcxoSta", "type": "int", "remark": "0---预热\\n1---失锁\\n2---跟踪\\n3---锁定\\n4---保持"}, {"name": "时间精度", "field": "fTimeAccur", "type": "float", "remark": "单位：ns"}, {"name": "晶振压控电压", "field": "fOcxoVoltage", "type": "float", "remark": "单位：V"}, {"name": "频率精度", "field": "fFreqAccur", "type": "float", "remark": "单位：ns"}, {"name": "发射模式", "field": "iEmitMode", "type": "int", "remark": "Bit0:表示发射诱骗信号模式；\\nBit1:表示打开发射干扰；\\nBit2:表示打开发射单载波；\\nBit7：高级功能（自适应检测关闭发射）\\n其他Bit保留"}, {"name": "诱骗模式", "field": "iDecepMode", "type": "int", "remark": "0:表示诱骗模式1\\n1:表示诱骗模式2"}, {"name": "自适应检测时间", "field": "iTime", "type": "int", "remark": "用于连续检测时间超时触发自动关闭信号发射"}, {"name": "GPS-L1工作状态字", "field": "sWorkStaL1", "type": "string", "remark": "格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GPS-L1转发卫星颗数", "field": "iSatNumL1", "type": "int", "remark": ""}, {"name": "GPS-L1转发卫星PRN号", "field": "aL1PRN", "type": "array", "remark": "每个元素对应转发卫星PRN号"}, {"name": "GPS-L1发射开关", "field": "iSwitchL1", "type": "int", "remark": ""}, {"name": "GPS-L1功率衰减值", "field": "fAttenL1", "type": "float", "remark": "单位：dB"}, {"name": "GPS-L1通道时延", "field": "fDelayL1", "type": "float", "remark": "单位：ns"}, {"name": "BDS-B1I工作状态字", "field": "sWorkStaB1I", "type": "string", "remark": "格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B1I转发卫星颗数", "field": "iSatNumB1I", "type": "int", "remark": ""}, {"name": "BDS-B1I转发卫星PRN号", "field": "aB1IPRN", "type": "array", "remark": "每个元素对应转发卫星PRN号"}, {"name": "BDS-B1I发射开关", "field": "iSwitchB1I", "type": "int", "remark": ""}, {"name": "BDS-B1I功率衰减值", "field": "fAttenB1I", "type": "float", "remark": "单位：dB"}, {"name": "BDS-B1I通道时延", "field": "fDelayB1I", "type": "float", "remark": "单位：ns"}, {"name": "GLO-G1工作状态字", "field": "sWorkStaG1", "type": "string", "remark": "格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GLO-G1转发卫星颗数", "field": "iSatNumG1", "type": "int", "remark": ""}, {"name": "GLO-G1转发卫星PRN号", "field": "aG1PRN", "type": "array", "remark": "每个元素对应转发卫星PRN号"}, {"name": "GLO-G1发射开关", "field": "iSwitchG1", "type": "int", "remark": ""}, {"name": "GLO-G1功率衰减值", "field": "fAttenG1", "type": "float", "remark": "单位：dB"}, {"name": "GLO-G1通道时延", "field": "fDelayG1", "type": "float", "remark": "单位：ns"}, {"name": "GAL-E1工作状态字", "field": "sWorkStaE1", "type": "string", "remark": "格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GAL-E1转发卫星颗数", "field": "iSatNumE1", "type": "int", "remark": ""}, {"name": "GAL-E1转发卫星PRN号", "field": "aE1PRN", "type": "array", "remark": "每个元素对应转发卫星PRN号"}, {"name": "GAL-E1发射开关", "field": "iSwitchE1", "type": "int", "remark": ""}, {"name": "GAL-E1功率衰减值", "field": "fAttenE1", "type": "float", "remark": "单位：dB"}, {"name": "GAL-E1通道时延", "field": "fDelayE1", "type": "float", "remark": "单位：ns"}, {"name": "功放开关", "field": "iPASwitch", "type": "int", "remark": "0表示关闭，1表示打开"}, {"name": "当前诱骗位置经度", "field": "dbSimuLon", "type": "double", "remark": "正:东经；负:西经；单位:度"}, {"name": "当前诱骗位置纬度", "field": "dbSimuLat", "type": "double", "remark": "正:北纬；负:南纬；单位:度"}, {"name": "当前诱骗位置高度", "field": "dbSimuAlt", "type": "double", "remark": "单位:米"}, {"name": "整点授时开关", "field": "iAutoTimingSw", "type": "int", "remark": "0表示关闭，1表示打开"}, {"name": "模拟初速度大小", "field": "fInitSpeedVal", "type": "float", "remark": "单位：m/s"}, {"name": "模拟初速度方向", "field": "fInitSpeedHead", "type": "float", "remark": "单位：°"}, {"name": "模拟加速度大小", "field": "fAccSpeedVal", "type": "float", "remark": "单位：m/s2"}, {"name": "模拟加速度方向", "field": "fAccSpeedHead", "type": "float", "remark": "单位：°"}, {"name": "模拟圆周运动半径", "field": "fCirRadius", "type": "float", "remark": "单位：m"}, {"name": "模拟圆周运动周期", "field": "fCirCycle", "type": "float", "remark": "单位：s"}, {"name": "模拟圆周运动方向", "field": "iCirRotDir", "type": "int", "remark": "0表示顺时针，1表示逆时针"}, {"name": "上电自动发射开关", "field": "iAutoTranSw", "type": "int", "remark": "0表示关闭，1表示打开"}, {"name": "运动模式开关状态", "field": "iSportModeSw", "type": "int", "remark": "0表示关闭，1表示打开，2表示不支持运动模式"}, {"name": "天线馈电控制开关", "field": "iAntSup", "type": "int", "remark": "0表示天线馈电关闭，1表示天线馈电开启"}, {"name": "GNSS屏蔽功能开关", "field": "iGnssScreenSw", "type": "int", "remark": "0表示GNSS屏蔽功能关闭，1表示GNSS屏蔽功能开启"}, {"name": "外部引脚1输出电平", "field": "iPinLevel1", "type": "int", "remark": "0表示低电平，1表示高电平, 外部引脚F3"}, {"name": "外部引脚2输出电平", "field": "iPinLevel2", "type": "int", "remark": "0表示低电平，1表示高电平, 外部引脚F5"}, {"name": "外部引脚3输出电平", "field": "iPinLevel3", "type": "int", "remark": "0表示低电平，1表示高电平, 外部引脚F7"}, {"name": "GNSS信号接收开关状态", "field": "iGnssRecv", "type": "int", "remark": "0表示GNSS信号接收关闭，1表示GNSS信号接收打开"}, {"name": "低功耗模式开关状态", "field": "iLowPowerSw", "type": "int", "remark": "0表示低功耗模式关闭\\n1表示低功耗模式打开\\n2 表示不支持"}], "note": "备注：1.默认间隔1秒，定时上报设备实时状态;\\n2.时间转换为字符串时间格式，精确到毫秒。例如：20190826174030555;\\n3.使用的是UTC时间进行发送，请注意\\n4.工作状态字、转发卫星颗数、转发卫星PRN号、发射开关\\nFF1205600{\\"iSysSta\\":2,\\"sTime\\":\\"20260528071604000\\",\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"sARMVer\\":\\"1.0.60\\",\\"sFPGAVer\\":\\"8.0.59\\",\\"iDevType\\":8388607,\\"iFreqSwitchSta\\":0,\\"iSysRunTime\\":161205,\\"iWorkMode\\":1,\\"iProtocol\\":4,\\"fEnvTemp\\":41.2,\\"sTsSyncSta\\":\\"00000000\\",\\"dbFixLon\\":104.058456,\\"dbFixLat\\":30.574890,\\"dbFixAlt\\":480,\\"iOcxoSta\\":3,\\"fTimeAccur\\":  4.6,\\"fOcxoVoltage\\":1.996579,\\"fFreqAccur\\":3.50E-11,\\"iEmitMode\\":0,\\"iPASwitch\\":0,\\"dbSimuLon\\":104.058456,\\"dbSimuLat\\":30.574890,\\"dbSimuAlt\\":580,\\"iAutoTimingSw\\":0,\\"fInitSpeedVal\\":0.000,\\"fInitSpeedHead\\":0.000,\\"fAccSpeedVal\\":0.000,\\"fAccSpeedHead\\":0.000,\\"fCirRadius\\":0.000,\\"fCirCycle\\":0.000,\\"iCirRotDir\\":0,\\"iAutoTranSw\\":0,\\"iSportModeSw\\":0,\\"iAntSup\\":1,\\"iGnssScreenSw\\":0,\\"iPinLevel1\\":1,\\"iPinLevel2\\":1,\\"iPinLevel3\\":1,\\"iGnssRecv\\":1,\\"sWorkStaL1\\":\\"00010000\\",\\"iSatNumL1\\":10,\\"aL1PRN\\":[30,11,5,24,23,21,18,20,15,29],\\"iSwitchL1\\":0,\\"fAttenL1\\":7,\\"fDelayL1\\":0,\\"sWorkStaB1I\\":\\"00010000\\",\\"iSatNumB1I\\":14,\\"aB1IPRN\\":[6,9,3,4,35,30,19,11,8,29,12,20,1,2],\\"iSwitchB1I\\":0,\\"fAttenB1I\\":7,\\"fDelayB1I\\":0,\\"sWorkStaG1\\":\\"00010000\\",\\"iSatNumG1\\":6,\\"aG1PRN\\":[17,3,24,4,2,18],\\"iSwitchG1\\":0,\\"fAttenG1\\":7,\\"fDelayG1\\":0,\\"sWorkStaE1\\":\\"00010000\\",\\"iSatNumE1\\":8,\\"aE1PRN\\":[32,15,34,13,27,3,5,8],\\"iSwitchE1\\":0,\\"fAttenE1\\":7,\\"fDelayE1\\":0}", "examples": ["FF1205600{\\"iSysSta\\":2,\\"sTime\\":\\"20260528071604000\\",\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"sARMVer\\":\\"1.0.60\\",\\"sFPGAVer\\":\\"8.0.59\\",\\"iDevType\\":8388607,\\"iFreqSwitchSta\\":0,\\"iSysRunTime\\":161205,\\"iWorkMode\\":1,\\"iProtocol\\":4,\\"fEnvTemp\\":41.2,\\"sTsSyncSta\\":\\"00000000\\",\\"dbFixLon\\":104.058456,\\"dbFixLat\\":30.574890,\\"dbFixAlt\\":480,\\"iOcxoSta\\":3,\\"fTimeAccur\\":  4.6,\\"fOcxoVoltage\\":1.996579,\\"fFreqAccur\\":3.50E-11,\\"iEmitMode\\":0,\\"iPASwitch\\":0,\\"dbSimuLon\\":104.058456,\\"dbSimuLat\\":30.574890,\\"dbSimuAlt\\":580,\\"iAutoTimingSw\\":0,\\"fInitSpeedVal\\":0.000,\\"fInitSpeedHead\\":0.000,\\"fAccSpeedVal\\":0.000,\\"fAccSpeedHead\\":0.000,\\"fCirRadius\\":0.000,\\"fCirCycle\\":0.000,\\"iCirRotDir\\":0,\\"iAutoTranSw\\":0,\\"iSportModeSw\\":0,\\"iAntSup\\":1,\\"iGnssScreenSw\\":0,\\"iPinLevel1\\":1,\\"iPinLevel2\\":1,\\"iPinLevel3\\":1,\\"iGnssRecv\\":1,\\"sWorkStaL1\\":\\"00010000\\",\\"iSatNumL1\\":10,\\"aL1PRN\\":[30,11,5,24,23,21,18,20,15,29],\\"iSwitchL1\\":0,\\"fAttenL1\\":7,\\"fDelayL1\\":0,\\"sWorkStaB1I\\":\\"00010000\\",\\"iSatNumB1I\\":14,\\"aB1IPRN\\":[6,9,3,4,35,30,19,11,8,29,12,20,1,2],\\"iSwitchB1I\\":0,\\"fAttenB1I\\":7,\\"fDelayB1I\\":0,\\"sWorkStaG1\\":\\"00010000\\",\\"iSatNumG1\\":6,\\"aG1PRN\\":[17,3,24,4,2,18],\\"iSwitchG1\\":0,\\"fAttenG1\\":7,\\"fDelayG1\\":0,\\"sWorkStaE1\\":\\"00010000\\",\\"iSatNumE1\\":8,\\"aE1PRN\\":[32,15,34,13,27,3,5,8],\\"iSwitchE1\\":0,\\"fAttenE1\\":7,\\"fDelayE1\\":0}"]}, {"title": "设置诱骗位置", "codes": ["601"], "appl": "601", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "经度", "field": "dbLon", "type": "double", "remark": "诱骗经度(正:东经；负:西经；单位:度)"}, {"name": "纬度", "field": "dbLat", "type": "double", "remark": "诱骗纬度(正:北纬；负:南纬；单位:度)"}, {"name": "高度", "field": "dbAlt", "type": "double", "remark": "诱骗高度(单位:米)"}], "note": "备注：1.例：FF0052601{\\"dbLon\\":104.0759937,\\"dbLat\\":30.5611823,\\"dbAlt\\":320}", "examples": ["FF0052601{\\"dbLon\\":104.0759937,\\"dbLat\\":30.5611823,\\"dbAlt\\":320}"]}, {"title": "诱骗发射开关", "codes": ["602"], "appl": "602-只使用于信号源产品", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "工作模式", "field": "iWorkMode", "type": "int", "remark": "1表示发射诱骗信号模式；\\n2表示打开发射干扰；\\n3表示打开发射单载波；\\n注：该字段为必要字段"}, {"name": "所有频点开关", "field": "iSwitch", "type": "int", "remark": "0表示关闭发射；\\n1表示打开发射；\\n注：该字段为非必要字段，该字段是对所有频点进行开关控制，后面字段是单频点开关，二者是互斥关系。填写该字段，单频点开关就不在填写"}, {"name": "GPS-L1开关", "field": "iSwitchL1", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B1I开关", "field": "iSwitchB1I", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO-G1开关", "field": "iSwitchG1", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO_G1单载波通道号", "field": "iToneG1Chan", "type": "int", "remark": "通道号取值为-7到6\\n注：该字段单载波模式为必要字段"}, {"name": "GAL-E1开关", "field": "iSwitchE1", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GPS-L2开关", "field": "iSwitchL2", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO-G2开关", "field": "iSwitchG2", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO_G2单载波通道号", "field": "iToneG2Chan", "type": "int", "remark": "通道号取值为-7到6\\n注：该字段单载波模式为必要字段"}, {"name": "GPS-L5开关", "field": "iSwitchL5", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B2I开关", "field": "iSwitchB2I", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B3I开关", "field": "iSwitchB3I", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B1C开关", "field": "iSwitchB1C", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GAL-E5A开关", "field": "iSwitchE5A", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GAL-E5B开关", "field": "iSwitchE5B", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B2A开关", "field": "iSwitchB2A", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "BDS-B2B开关", "field": "iSwitchB2B", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GAL-E6开关", "field": "iSwitchE6", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO-G3开关", "field": "iSwitchG3", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "NAVIC-L5开关", "field": "iSwitchNAVICL5", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "QZSS-L1CA开关", "field": "iSwitchQZSSL1CA", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "QZSS-L1C开关", "field": "iSwitchQZSSL1C", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "QZSS-L2C开关", "field": "iSwitchQZSSL2C", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "QZSS-L5开关", "field": "iSwitchQZSSL5", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GPS-L1C开关", "field": "iSwitchL1C", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "NAVIC-S开关", "field": "iSwitchNAVICS", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "NAVIC-L1开关", "field": "iSwitchNAVICL1", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO-L1OC开关", "field": "iSwitchGLOL1OC", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GLO-L2OC开关", "field": "iSwitchGLOL2OC", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GPS-L1P开关", "field": "iSwitchGPSL1P", "type": "int", "remark": "0:关闭发射；1:打开发射；"}, {"name": "GPS-L2P开关", "field": "iSwitchGPSL2P", "type": "int", "remark": "0:关闭发射；1:打开发射；"}], "note": "备注：\\n1.结合当前设备类型，只需发送相应的字段即可；\\n2.602 开发射先选工作模式 iWorkMode：1 表示发射诱骗信号模式、2 表示打开发射干扰、3 表示打开发射单载波；再开对应频点开关，全频点 iSwitch 与单频点开关（如 iSwitchL1）二选一，只发送支持频点的开关字段。定向驱离/圆周运动/迫降用 iWorkMode=1（诱骗），干扰用 iWorkMode=2，单载波用 iWorkMode=3。确认当前功能：看 600 心跳的发射模式（iEmitMode）当前值；用 736 查询诱骗控制参数（反馈 786），看当前选的功能/参数。\\n3.例：FF0029602{\\"iWorkMode\\":1,\\"iSwitchL1\\":1}", "examples": ["FF0029602{\\"iWorkMode\\":1,\\"iSwitchL1\\":1}"]}, {"title": "设置诱骗设备功率衰减值", "codes": ["603"], "appl": "603-只使用于信号源产品", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "GPS-L1功率衰减值", "field": "fAttenL1", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B1I功率衰减值", "field": "fAttenB1I", "type": "float", "remark": "范围：0~89dB"}, {"name": "GLO-G1功率衰减值", "field": "fAttenG1", "type": "float", "remark": "范围：0~89dB"}, {"name": "GAL-E1功率衰减值", "field": "fAttenE1", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L2功率衰减值", "field": "fAttenL2", "type": "float", "remark": "范围：0~89dB"}, {"name": "GLO-G2功率衰减值", "field": "fAttenG2", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L5功率衰减值", "field": "fAttenL5", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B2I功率衰减值", "field": "fAttenB2I", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B3I功率衰减值", "field": "fAttenB3I", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B1C功率衰减值", "field": "fAttenB1C", "type": "float", "remark": "范围：0~89dB"}, {"name": "GAL-E5A功率衰减值", "field": "fAttenE5A", "type": "float", "remark": "范围：0~89dB"}, {"name": "GAL-E5B功率衰减值", "field": "fAttenE5B", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B2A功率衰减值", "field": "fAttenB2A", "type": "float", "remark": "范围：0~89dB"}, {"name": "BDS-B2B功率衰减值", "field": "fAttenB2B", "type": "float", "remark": "范围：0~89dB"}, {"name": "GAL-E6功率衰减值", "field": "fAttenE6", "type": "float", "remark": "范围：0~89dB"}, {"name": "GLO-G3功率衰减值", "field": "fAttenG3", "type": "float", "remark": "范围：0~89dB"}, {"name": "NAVIC-L5功率衰减值", "field": "fAttenNAVICL5", "type": "float", "remark": "范围：0~89dB"}, {"name": "QZSS-L1CA功率衰减值", "field": "fAttenQZSSL1CA", "type": "float", "remark": "范围：0~89dB"}, {"name": "QZSS-L1C功率衰减值", "field": "fAttenQZSSL1C", "type": "float", "remark": "范围：0~89dB"}, {"name": "QZSS-L2C功率衰减值", "field": "fAttenQZSSL2C", "type": "float", "remark": "范围：0~89dB"}, {"name": "QZSS-L5功率衰减值", "field": "fAttenQZSSL5", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L1C功率衰减值", "field": "fAttenL1C", "type": "float", "remark": "范围：0~89dB"}, {"name": "NAVIC-S功率衰减值", "field": "fAttenNAVICS", "type": "float", "remark": "范围：0~89dB"}, {"name": "NAVIC-L1功率衰减值", "field": "fAttenNAVICL1", "type": "float", "remark": "范围：0~89dB"}, {"name": "GLO-L1OC功率衰减值", "field": "fAttenGLOL1OC", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L2OC功率衰减值", "field": "fAttenGLOL2OC", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L1P功率衰减值", "field": "fAttenGPSL1P", "type": "float", "remark": "范围：0~89dB"}, {"name": "GPS-L2P功率衰减值", "field": "fAttenGPSL2P", "type": "float", "remark": "范围：0~89dB"}], "note": "备注：\\n1.结合当前设备类型，只需发送相应的字段即可；\\n2.例：FF0014603{\\"fAttenL1\\":0}", "examples": ["FF0014603{\\"fAttenL1\\":0}"]}, {"title": "设置诱骗设备通道时延值", "codes": ["604"], "appl": "604-只使用于信号源产品", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "GPS-L1通道时延值", "field": "fDelayL1", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B1I通道时延值", "field": "fDelayB1I", "type": "float", "remark": "单位:ns"}, {"name": "GLO-G1通道时延值", "field": "fDelayG1", "type": "float", "remark": "单位:ns"}, {"name": "GAL-E1通道时延值", "field": "fDelayE1", "type": "float", "remark": "单位:ns"}, {"name": "GPS-L2通道时延值", "field": "fDelayL2", "type": "float", "remark": "单位:ns"}, {"name": "GLO-G2通道时延值", "field": "fDelayG2", "type": "float", "remark": "单位:ns"}, {"name": "GPS-L5通道时延值", "field": "fDelayL5", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B2I通道时延值", "field": "fDelayB2I", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B3I通道时延值", "field": "fDelayB3I", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B1C通道时延值", "field": "fDelayB1C", "type": "float", "remark": "单位:ns"}, {"name": "GAL-E5A通道时延值", "field": "fDelayE5A", "type": "float", "remark": "单位:ns"}, {"name": "GAL-E5B通道时延值", "field": "fDelayE5B", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B2A通道时延值", "field": "fDelayB2A", "type": "float", "remark": "单位:ns"}, {"name": "BDS-B2B通道时延值", "field": "fDelayB2B", "type": "float", "remark": "单位:ns"}, {"name": "GAL-E6通道时延值", "field": "fDelayE6", "type": "float", "remark": "单位:ns"}, {"name": "GPS-G3通道时延值", "field": "fDelayG3", "type": "float", "remark": "单位:ns"}, {"name": "NAVIC-L5通道时延值", "field": "fDelayNAVICL5", "type": "float", "remark": "单位:ns"}, {"name": "QZSS-L1CA通道时延值", "field": "fDelayQZSSL1CA", "type": "float", "remark": "单位:ns"}, {"name": "QZSS-L1C通道时延值", "field": "fDelayQZSSL1C", "type": "float", "remark": "单位:ns"}, {"name": "QZSS-L2C通道时延值", "field": "fDelayQZSSL2C", "type": "float", "remark": "单位:ns"}, {"name": "QZSS-L5通道时延值", "field": "fDelayQZSSL5", "type": "float", "remark": "单位:ns"}, {"name": "GPS-L1C通道时延值", "field": "fDelayL1C", "type": "float", "remark": "单位:ns"}, {"name": "NAVIC-S通道时延值", "field": "fDelayNAVICS", "type": "float", "remark": "单位:ns"}, {"name": "NAVIC-L1通道时延值", "field": "fDelayNAVICL1", "type": "float", "remark": "单位:ns"}, {"name": "GLO-L1OC通道时延值", "field": "fDelayGLOL1OC", "type": "float", "remark": "单位:ns"}, {"name": "GLO-L2OC通道时延值", "field": "fDelayGLOL2OC", "type": "float", "remark": "单位:ns"}, {"name": "GPS-L1P通道时延值", "field": "fDelayGPSL1P", "type": "float", "remark": "单位:ns"}, {"name": "GPS-L2P通道时延值", "field": "fDelayGPSL2P", "type": "float", "remark": "单位:ns"}], "note": "备注：\\n1.结合当前设备类型，只需发送相应的字段即可；\\n2.例：FF0014604{\\"fDelayL1\\":5}", "examples": ["FF0014604{\\"fDelayL1\\":5}"]}, {"title": "设置诱骗设备进行重启", "codes": ["605"], "appl": "605", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "设备重启", "field": "sReboot", "type": "string", "remark": "“REBOOT”"}], "note": "备注：1.例：FF0020605{\\"sReboot\\":\\"REBOOT\\"}", "examples": ["FF0020605{\\"sReboot\\":\\"REBOOT\\"}"]}, {"title": "GPS/BDS星历加注操作", "codes": ["606"], "appl": "606", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "卫星类型", "field": "iType", "type": "int", "remark": "0表示GPS\\n1表示BDS\\n其它无效；GLONASS（iType=2）见607，GAL（iType=3）见626"}, {"name": "卫星PRN号", "field": "iPRN", "type": "int", "remark": "卫星的PRN编号"}, {"name": "week", "field": "week", "type": "int", "remark": "周数，模1024"}, {"name": "IODC", "field": "IODC", "type": "int", "remark": "卫星时钟参数数据期号"}, {"name": "toc", "field": "toc", "type": "int", "remark": "卫星时钟参数参考时间，单位：秒"}, {"name": "af2", "field": "af2", "type": "Float", "remark": "卫星时钟参数2次项系数"}, {"name": "af1", "field": "af1", "type": "Float", "remark": "卫星时钟参数1次项系数"}, {"name": "af0", "field": "af0", "type": "Double", "remark": "卫星时钟参数常数项"}, {"name": "delta_n", "field": "delta_n", "type": "Float", "remark": "卫星平均角速度校正值，单位：rad/s"}, {"name": "m0", "field": "m0", "type": "Double", "remark": "平近点角，单位：rad"}, {"name": "crs", "field": "crs", "type": "Float", "remark": "轨道半径的正弦调和项改正的振幅"}, {"name": "cuc", "field": "cuc", "type": "Float", "remark": "纬度幅角的余弦调和项改正的振幅"}, {"name": "cus", "field": "cus", "type": "Float", "remark": "纬度幅角的正弦调和项改正的振幅"}, {"name": "cic", "field": "cic", "type": "Float", "remark": "轨道倾角的余弦调和项改正的振幅"}, {"name": "cis", "field": "cis", "type": "Float", "remark": "轨道倾角的正弦调和项改正的振幅"}, {"name": "crc", "field": "crc", "type": "Float", "remark": "轨道半径的余弦调和项改正的振幅"}, {"name": "e", "field": "e", "type": "Double", "remark": "轨道偏心率"}, {"name": "sqrtA", "field": "sqrtA", "type": "Double", "remark": "轨道长半径的平方根，单位："}, {"name": "toe", "field": "toe", "type": "int", "remark": "星历表参考历元，单位：秒"}, {"name": "Omega0", "field": "Omega0", "type": "Double", "remark": "按参考历元计算的升交点赤经，单位：rad"}, {"name": "i0", "field": "i0", "type": "Double", "remark": "按参考历元计算的轨道倾角, 单位：rad"}, {"name": "w", "field": "w", "type": "Double", "remark": "近地点角距, 单位：rad"}, {"name": "Omega_d", "field": "Omega_d", "type": "Double", "remark": "升交点赤经变化率, 单位：rad/s"}, {"name": "tgd", "field": "tgd", "type": "Float", "remark": "群延迟, 单位：秒"}, {"name": "IODE", "field": "IODE", "type": "int", "remark": "卫星星历参数数据期号"}, {"name": "AODO", "field": "AODO", "type": "int", "remark": "数据偏移龄期"}, {"name": "Idot", "field": "Idot", "type": "Float", "remark": "轨道倾角变化率, 单位：rad/s"}], "note": "备注：示例为真实星历数据：GPS（iType=0，PRN 15）与 BDS（iType=1，PRN 1）各一条，切换 iType 载入对应示例。", "examples": ["FF0517606{\\"iType\\":0,\\"iPRN\\":15,\\"week\\":400,\\"IODC\\":12,\\"toc\\":144000,\\"af2\\":0.0,\\"af1\\":2.84217094304e-12,\\"af0\\":0.0004655574448407,\\"delta_n\\":4.456614207299e-09,\\"m0\\":-2.367922242152,\\"crs\\":-53.53125,\\"cuc\\":-2.769753336906e-06,\\"cus\\":1.045875251293e-05,\\"cic\\":2.011656761169e-07,\\"cis\\":6.519258022308e-08,\\"crc\\":160.75,\\"e\\":0.01690953481011,\\"sqrtA\\":5153.598674774,\\"toe\\":144000,\\"Omega0\\":-0.03131115017794,\\"i0\\":0.9469382502705,\\"w\\":1.58535162291,\\"Omega_d\\":-7.57031533402e-09,\\"tgd\\":-1.117587089539e-08,\\"Idot\\":5.043067206849e-10,\\"IODE\\":12,\\"AODO\\":0}", "FF0509606{\\"iType\\":1,\\"iPRN\\":1,\\"week\\":1092,\\"IODC\\":1,\\"toc\\":140400,\\"af2\\":0.0,\\"af1\\":3.552713678801e-15,\\"af0\\":-9.03382897377e-07,\\"delta_n\\":7.968546207649e-09,\\"m0\\":-2.623439294057,\\"crs\\":685.8125,\\"cuc\\":2.250215038657e-05,\\"cus\\":-4.105735570192e-06,\\"cic\\":-9.266659617424e-08,\\"cis\\":-4.284083843231e-08,\\"crc\\":122.90625,\\"e\\":0.0004980963421986,\\"sqrtA\\":6493.45825386,\\"toe\\":140400,\\"Omega0\\":0.7113298676413,\\"i0\\":0.08592163191799,\\"w\\":2.027600449469,\\"Omega_d\\":-6.839213452121e-09,\\"tgd\\":4.5e-09,\\"Idot\\":5.70023743777e-10,\\"IODE\\":1,\\"AODO\\":0}"]}, {"title": "GLONASS星历加注操作", "codes": ["607"], "appl": "607", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "卫星类型", "field": "iType", "type": "Byte", "remark": "2表示GLONASS\\n其它无效；GPS（iType=0）/BDS（iType=1）见606，GAL（iType=3）见626"}, {"name": "PRN", "field": "iPRN", "type": "int", "remark": "卫星PRN编号"}, {"name": "tb", "field": "tb", "type": "int", "remark": "星历参考时刻，模86400，UTC+3时区,单位：秒"}, {"name": "x", "field": "x", "type": "Double", "remark": "卫星位置x，单位：m"}, {"name": "y", "field": "y", "type": "Double", "remark": "卫星位置y，单位：m"}, {"name": "z", "field": "z", "type": "Double", "remark": "卫星位置z，单位：m"}, {"name": "xd", "field": "xd", "type": "Double", "remark": "卫星速度x，单位：m/s"}, {"name": "yd", "field": "yd", "type": "Double", "remark": "卫星速度y，单位：m/s"}, {"name": "zd", "field": "zd", "type": "Double", "remark": "卫星速度z，单位：m/s"}, {"name": "xdd", "field": "xdd", "type": "Double", "remark": "卫星摄动加速度x，单位：m/s2"}, {"name": "ydd", "field": "ydd", "type": "Double", "remark": "卫星摄动加速度y，单位：m/s2"}, {"name": "zdd", "field": "zdd", "type": "Double", "remark": "卫星摄动加速度z，单位：m/s2"}, {"name": "tn", "field": "tn", "type": "Double", "remark": "卫星钟差，单位：秒"}, {"name": "facc", "field": "facc", "type": "Float", "remark": "卫星频率偏差值"}, {"name": "NA", "field": "NA", "type": "int", "remark": "从跳秒闰年开始的四年期内的日历天序号"}, {"name": "N4", "field": "N4", "type": "int", "remark": "始于1996年的每四年为周期的时间间隔数"}], "note": "备注：示例为真实星历数据：GLONASS（iType=2，PRN 18）。", "examples": ["FF0281607{\\"iType\\":2,\\"iPRN\\":18,\\"tb\\":65700.0,\\"x\\":-8390579.101563001,\\"y\\":9785994.628906,\\"z\\":22040144.53125,\\"xd\\":-3012.6953125,\\"yd\\":-85.6351852417,\\"zd\\":-1105.774879456,\\"xdd\\":-1.862645149231e-06,\\"ydd\\":3.725290298462e-06,\\"zdd\\":0.0,\\"tn\\":-0.0002937959507108,\\"facc\\":1.818989403546e-12,\\"NA\\":0,\\"N4\\":8}"]}, {"title": "设置模拟初速度参数", "codes": ["608"], "appl": "608", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "初速度大小", "field": "fInitSpeedVal", "type": "float", "remark": "单位：m/s"}, {"name": "初速度方向", "field": "fInitSpeedHead", "type": "float", "remark": "单位：度"}], "note": "备注：1.例：FF0040608{\\"fInitSpeedVal\\":10,\\"fInitSpeedHead\\":20}", "examples": ["FF0040608{\\"fInitSpeedVal\\":10,\\"fInitSpeedHead\\":20}"]}, {"title": "设置模拟加速度参数", "codes": ["609"], "appl": "609", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "加速度大小", "field": "fAccSpeedVal", "type": "float", "remark": "单位：m/s2"}, {"name": "加速度方向", "field": "fAccSpeedHead", "type": "float", "remark": "单位：度"}], "note": "备注：1.例：FF0038609{\\"fAccSpeedVal\\":10,\\"fAccSpeedHead\\":20}", "examples": ["FF0038609{\\"fAccSpeedVal\\":10,\\"fAccSpeedHead\\":20}"]}, {"title": "设置模拟圆周运动参数", "codes": ["610"], "appl": "610", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "圆周半径", "field": "fCirRadius", "type": "float", "remark": "单位：m"}, {"name": "运动周期", "field": "fCirCycle", "type": "float", "remark": "单位：s"}, {"name": "运动方向", "field": "iCirRotDir", "type": "int", "remark": "0表示顺时针，1表示逆时针"}], "note": "备注：1.例：FF0049610{\\"fCirRadius\\":100,\\"fCirCycle\\":200,\\"iCirRotDir\\":0}", "examples": ["FF0049610{\\"fCirRadius\\":100,\\"fCirCycle\\":200,\\"iCirRotDir\\":0}"]}, {"title": "设置整点自动授时开关", "codes": ["611"], "appl": "611", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "整点自动授时开关", "field": "iAutoTimingSw", "type": "int", "remark": "0表示关闭，1表示打开"}], "note": "备注：1.例：FF0019611{\\"iAutoTimingSw\\":1}", "examples": ["FF0019611{\\"iAutoTimingSw\\":1}"]}, {"title": "注入高动态轨迹", "codes": ["612"], "appl": "612", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "位置X", "field": "dbPosEcefX", "type": "double", "remark": "位置X坐标值(ECEF坐标系)"}, {"name": "位置Y", "field": "dbPosEcefY", "type": "double", "remark": "位置Y坐标值(ECEF坐标系)"}, {"name": "位置Z", "field": "dbPosEcefZ", "type": "double", "remark": "位置Z坐标值(ECEF坐标系)"}, {"name": "速度X", "field": "dbVelEcefX", "type": "double", "remark": "速度X坐标值(ECEF坐标系)"}, {"name": "速度Y", "field": "dbVelEcefY", "type": "double", "remark": "速度Y坐标值(ECEF坐标系)"}, {"name": "速度Z", "field": "dbVelEcefZ", "type": "double", "remark": "速度Z坐标值(ECEF坐标系)"}, {"name": "加速度X", "field": "dbAccEcefX", "type": "double", "remark": "加速度X坐标值(ECEF坐标系)"}, {"name": "加速度Y", "field": "dbAccEcefY", "type": "double", "remark": "加速度Y坐标值(ECEF坐标系)"}, {"name": "加速度Z", "field": "dbAccEcefZ", "type": "double", "remark": "加速度Z坐标值(ECEF坐标系)"}, {"name": "加加速度X", "field": "dbJerkEcefX", "type": "double", "remark": "加加速度X坐标值(ECEF坐标系)"}, {"name": "加加速度Y", "field": "dbJerkEcefY", "type": "double", "remark": "加加速度Y坐标值(ECEF坐标系)"}, {"name": "加加速度Z", "field": "dbJerkEcefZ", "type": "double", "remark": "加加速度Z坐标值(ECEF坐标系)"}, {"name": "标识", "field": "dbFlag", "type": "char", "remark": "命令标识：-1表示第一个点；0表示中间点；1表示最后一个轨迹点"}], "note": "备注：注入频率 100HZ", "examples": []}, {"title": "设置系统时间", "codes": ["613"], "appl": "613", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "年", "field": "iYear", "type": "int", "remark": "实际年份，例如2012"}, {"name": "月", "field": "iMonth", "type": "int", "remark": "范围：1~12"}, {"name": "日", "field": "iDay", "type": "int", "remark": "范围：1~31"}, {"name": "时", "field": "iHour", "type": "int", "remark": "范围：0~23"}, {"name": "分", "field": "iMin", "type": "int", "remark": "范围：0~59"}, {"name": "秒", "field": "iSec", "type": "int", "remark": "范围：0~59"}], "note": "备注：1.例：FF0064613{\\"iYear\\":2020,\\"iMonth\\":3,\\"iDay\\":2,\\"iHour\\":12,\\"iMin\\":0, \\"iSec\\":1}\\n2.使用的是UTC时间进行授时，请注意\\n3.收天上卫星进行授时可以忽略此命令", "examples": ["FF0064613{\\"iYear\\":2020,\\"iMonth\\":3,\\"iDay\\":2,\\"iHour\\":12,\\"iMin\\":0, \\"iSec\\":1}"]}, {"title": "设置上电自动发射开关", "codes": ["614"], "appl": "614", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "上电自动发射开关", "field": "iAutoTranSw", "type": "int", "remark": "0表示关闭，1表示打开"}], "note": "备注：1.例：FF0017614{\\"iAutoTranSw\\":1}", "examples": ["FF0017614{\\"iAutoTranSw\\":1}"]}, {"title": "设置设备心跳巡检发送周期", "codes": ["615"], "appl": "615", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "发送周期", "field": "iCycle", "type": "int", "remark": "单位：s，默认 1，1到30有效，其它值均无效"}], "note": "备注：1.例：FF0012615{\\"iCycle\\":3}", "examples": ["FF0012615{\\"iCycle\\":3}"]}, {"title": "设置天线馈电控制开关", "codes": ["617"], "appl": "617", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "天线馈电控制", "field": "iAntSup", "type": "int", "remark": "0表示关闭馈电，1表示打开馈电，其它值均无效"}], "note": "备注：1.例：FF0013617{\\"iAntSup\\":0}", "examples": ["FF0013617{\\"iAntSup\\":0}"]}, {"title": "更新接收端IP、端口（登录）", "codes": ["619"], "appl": "619", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "接收端IP", "field": "sIP", "type": "string", "remark": "更新接收端IP信息，例：“192.168.10.230”"}, {"name": "接收端端口", "field": "iPort", "type": "int", "remark": "更新接收端端口信息"}], "note": "备注：1.例：FF0037619{\\"sIP\\":\\"192.168.10.230\\",\\"iPort\\":9098}\\n2.此指令仅限于为使能周期发送心跳巡检报文，不再用于登录后才能响应其它指令", "examples": ["FF0037619{\\"sIP\\":\\"192.168.10.230\\",\\"iPort\\":9098}"]}, {"title": "清空接收端IP、端口（注销）", "codes": ["620"], "appl": "620", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "接收端IP", "field": "sIP", "type": "string", "remark": "更新接收端IP信息，例：“192.168.10.230”"}, {"name": "接收端端口", "field": "iPort", "type": "int", "remark": "更新接收端端口信息"}], "note": "备注：1.例：FF0037620{\\"sIP\\":\\"192.168.10.230\\",\\"iPort\\":9098}", "examples": ["FF0037620{\\"sIP\\":\\"192.168.10.230\\",\\"iPort\\":9098}"]}, {"title": "设置GNSS屏蔽功能", "codes": ["621"], "appl": "621", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "打开状态", "field": "iSwitch", "type": "int", "remark": "0表示关闭GNSS屏蔽功能，1表示打开GNSS屏蔽功能，其它值均无效"}], "note": "备注：1.例：FF0013621{\\"iSwitch\\":1}\\n2.此命令为设置GNSS屏蔽功能，其中iSwitch字段，一直为1,作为标识；\\n      3.此命令的调用逻辑，等同于“设置模拟初速度参数（608）”，（609），（610）等，均通过“功放发射开关（602）”，进行打开/关闭功能。", "examples": ["FF0013621{\\"iSwitch\\":1}"]}, {"title": "设置外部引脚输出电平", "codes": ["622"], "appl": "622", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "输出电平1", "field": "iPinLevel1", "type": "int", "remark": "0表示低电平，1表示高电平，外部引脚F3"}, {"name": "输出电平2", "field": "iPinLevel2", "type": "int", "remark": "0表示低电平，1表示高电平, 外部引脚F5"}, {"name": "输出电平3", "field": "iPinLevel3", "type": "int", "remark": "0表示低电平，1表示高电平, 外部引脚F7"}], "note": "备注：\\n1.如果只控制特定的几个引脚，只需发送相应的字段就可以\\n2.例：FF0016622{\\"iPinLevel1\\":1}", "examples": ["FF0016622{\\"iPinLevel1\\":1}"]}, {"title": "设置特殊圆周运动", "codes": ["623"], "appl": "623", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "圆心经度", "field": "dbCenterLon", "type": "double", "remark": "诱骗经度(正:东经；负:西经；单位:度)"}, {"name": "圆心纬度", "field": "dbCenterLat", "type": "double", "remark": "诱骗纬度(正:北纬；负:南纬；单位:度)"}, {"name": "圆心高度", "field": "dbCenterAlt", "type": "double", "remark": "诱骗高度(单位:米)"}, {"name": "圆周半径", "field": "dbCirRadius", "type": "double", "remark": "单位：m"}, {"name": "运动周期", "field": "dbCirCycle", "type": "double", "remark": "单位：s"}, {"name": "运动方向", "field": "iCirRotDir", "type": "int", "remark": "0表示顺时针，1表示逆时针"}], "note": "备注：1.例：FF0120623{\\"dbCenterLon\\":104.0759937,\\"dbCenterLat\\":30.5611823,\\"dbCenterAlt\\":519,\\"dbCirRadius\\":100,\\"dbCirCycle\\":200,\\"iCirRotDir\\":0}", "examples": ["FF0120623{\\"dbCenterLon\\":104.0759937,\\"dbCenterLat\\":30.5611823,\\"dbCenterAlt\\":519,\\"dbCirRadius\\":100,\\"dbCirCycle\\":200,\\"iCirRotDir\\":0}"]}, {"title": "版本升级指令(arm.bin)", "codes": ["703"], "appl": "703-通用产品指令；别名：便携式编号 624", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "ARM升级控制", "field": "sArmUpdate", "type": "string", "remark": "“UPDATE”: 触发设备升级ARM"}, {"name": "FPGA升级控制", "field": "sFpgaUpdate", "type": "string", "remark": "“UPDATE”: 触发设备升级FPGA"}], "note": "备注：\\n1.将升级文件(arm.bin)放入设备后通过该指令触发升级；\\n2.例：FF0023703{\\"sArmUpdate\\":\\"UPDATE\\"}\\n注意：使用该指令后设备会自动重启并使用传入的文件(arm.bin)升级。", "examples": ["FF0023703{\\"sArmUpdate\\":\\"UPDATE\\"}"]}, {"title": "诱骗模式及发射控制", "codes": ["625"], "appl": "625", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "信号发射开关", "field": "iSwitchEmit", "type": "int", "remark": "诱骗信号发射控制\\n0:关闭信号发射\\n1:开启信号发射"}, {"name": "信号发射开关(分频点控制)", "field": "iSwitchEmitAsType", "type": "int", "remark": "按频点控制发射状态，一个bit表示一个频点，0：关闭发射 1：开启发射\\nBit0: GPS L1\\nBit1: BDS B1i\\nBit2: GLO R1\\nBit3: GAL E1\\nBit4: GPS L2\\nBit5: GLO G2\\nBit6: GPS L5\\nBit7: BDS B2I\\nBit8: BDS B3I\\nBit9: BDS B1C\\nBit10:GAL E5A\\nBit11:GAL E5B\\nBit12:BDS B2A\\nBit13:BDS B2B\\nBit14:GAL E6\\nBit15:GLO G3\\nBit16:NAVIC L5\\nBit17:QZSS L1CA\\nBit18:QZSS L1C\\nBit19:QZSS L2C\\nBit20:QZSS L5\\nBit21:GPS L1C\\nBit22:NAVIC S\\nBit23:NAVIC L1\\nBit24:GLO L1OC\\nBit25:GLO L2OC\\nBit26:GPS L1P\\nBit27:GPS L2P\\n\\n注：该字段只适用于便携式产品"}, {"name": "设备朝向角度", "field": "iDeviceHeading", "type": "int", "remark": "0~360度(设备当前所指向的方向，需要实时更新)"}, {"name": "航向诱导模式", "field": "iSwitchHeadingCtrl", "type": "int", "remark": "0~360度(设置诱骗目标的运动方向)"}, {"name": "诱骗信号模式", "field": "iSwitchLureCtrl", "type": "int", "remark": "1:未选择诱骗模式\\n2:圆周运动诱骗\\n3:迫降诱骗(需要在配置文件中配置禁飞区坐标)\\n4:压制干扰\\n备注: 包括航向诱导模式，诱骗信号模式同时只能生效一个！"}, {"name": "速度挡位", "field": "iSwitchSpeedGear", "type": "int", "remark": "1:一档(默认档位)\\n2:二档\\n3:三档(坠机档位)"}, {"name": "功率挡位(通道时延、衰减、递推距离)", "field": "iSwitchPowerGear", "type": "int", "remark": "1:一档(默认)\\n2:二档\\n3:三档\\n4:四档\\n5:五档"}], "note": "备注：\\n1.须先进行功能选择再进行发射开关\\n2.625 默认关闭：702 设 [file_cfg_sw = 1] 打开，打开后配置走 lure_file.txt。\\n例：\\n(1)FF0026625{\\"iSwitchHeadingCtrl\\":200}\\n(2)FF0017625{\\"iSwitchEmit\\":1}", "examples": ["FF0026625{\\"iSwitchHeadingCtrl\\":200}", "FF0017625{\\"iSwitchEmit\\":1}"]}, {"title": "GAL星历加注操作", "codes": ["626"], "appl": "626-只使用于信号源产品", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "卫星类型", "field": "iType", "type": "int", "remark": "3表示GAL（Galileo）\\n其它无效；GPS（iType=0）/BDS（iType=1）见606，GLONASS（iType=2）见607"}, {"name": "卫星PRN号", "field": "iPRN", "type": "int", "remark": "卫星的PRN编号"}, {"name": "week", "field": "week", "type": "int", "remark": "周数，模1024"}, {"name": "IODnav", "field": "IODC", "type": "int", "remark": "卫星时钟参数数据期号"}, {"name": "toc", "field": "toc", "type": "int", "remark": "卫星时钟参数参考时间，单位：秒"}, {"name": "af2", "field": "af2", "type": "Float", "remark": "卫星时钟参数2次项系数"}, {"name": "af1", "field": "af1", "type": "Float", "remark": "卫星时钟参数1次项系数"}, {"name": "af0", "field": "af0", "type": "Double", "remark": "卫星时钟参数常数项"}, {"name": "delta_n", "field": "delta_n", "type": "Float", "remark": "卫星平均角速度校正值，单位：rad/s"}, {"name": "m0", "field": "m0", "type": "Double", "remark": "平近点角，单位：rad"}, {"name": "crs", "field": "crs", "type": "Float", "remark": "轨道半径的正弦调和项改正的振幅"}, {"name": "cuc", "field": "cuc", "type": "Float", "remark": "纬度幅角的余弦调和项改正的振幅"}, {"name": "cus", "field": "cus", "type": "Float", "remark": "纬度幅角的正弦调和项改正的振幅"}, {"name": "cic", "field": "cic", "type": "Float", "remark": "轨道倾角的余弦调和项改正的振幅"}, {"name": "cis", "field": "cis", "type": "Float", "remark": "轨道倾角的正弦调和项改正的振幅"}, {"name": "crc", "field": "crc", "type": "Float", "remark": "轨道半径的余弦调和项改正的振幅"}, {"name": "e", "field": "e", "type": "Double", "remark": "轨道偏心率"}, {"name": "sqrtA", "field": "sqrtA", "type": "Double", "remark": "轨道长半径的平方根，单位："}, {"name": "toe", "field": "toe", "type": "int", "remark": "星历表参考历元，单位：秒"}, {"name": "Omega0", "field": "Omega0", "type": "Double", "remark": "按参考历元计算的升交点赤经，单位：rad"}, {"name": "i0", "field": "i0", "type": "Double", "remark": "按参考历元计算的轨道倾角, 单位：rad"}, {"name": "w", "field": "w", "type": "Double", "remark": "近地点角距, 单位：rad"}, {"name": "Omega_d", "field": "Omega_d", "type": "Double", "remark": "升交点赤经变化率, 单位：rad/s"}, {"name": "tgd", "field": "tgd", "type": "Float", "remark": "群延迟, 单位：秒"}, {"name": "Idot", "field": "Idot", "type": "Float", "remark": "轨道倾角变化率, 单位：rad/s"}], "note": "备注：示例为真实星历数据：GAL（iType=3，PRN 11）。", "examples": ["FF0507626{\\"iType\\":3,\\"iPRN\\":11,\\"week\\":1424,\\"IODC\\":108,\\"toc\\":141000,\\"af2\\":0.0,\\"af1\\":-4.931166586175e-12,\\"af0\\":0.005891308770515,\\"delta_n\\":2.837261040454e-09,\\"m0\\":1.460128291564,\\"crs\\":-6.34375,\\"cuc\\":-3.594905138016e-07,\\"cus\\":-2.674758434296e-06,\\"cic\\":6.332993507385e-08,\\"cis\\":-4.097819328308e-08,\\"crc\\":414.96875,\\"e\\":0.0002309920964763,\\"sqrtA\\":5440.604337692,\\"toe\\":141000,\\"Omega0\\":-1.704796373715,\\"i0\\":0.9931227993223,\\"w\\":0.1922756519327,\\"Omega_d\\":-5.80667044256e-09,\\"tgd\\":-1.583248376846e-08,\\"Idot\\":-4.178745490094e-11}"]}, {"title": "设置配置文件(lure_file.txt)参数值操作", "codes": ["702"], "appl": "702-通用产品指令；别名：便携式编号 626", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "范围档位参数节名", "field": "Range Gear Setting", "type": "string", "remark": "备注：填写格式为：”[键名 = 键值]”(1 <= n <= 5)\\n(1) \\"[chn_delay[n] = val]\\"\\n(2) \\"[power_atten[n] = val]\\"\\n(3) \\"[out_dist[n] = val]\\""}, {"name": "速度档位参数节名", "field": "Speed Gear Setting", "type": "string", "remark": "备注：填写格式为：”[键名 = 键值]”(1 <= n <= 3)\\n\\"[sharp_speed[n] = val]\\""}, {"name": "圆周诱导参数节名", "field": "Circle Gear Setting", "type": "string", "remark": "备注：填写格式为：”[键名 = 键值]”\\n\\"[radius = val]\\"\\n\\"[shift_dist = val]\\"\\n\\"[shift_dir = val]\\"\\n\\"[dir = val]\\"备注：值为0或1\\n\\"[user_alt = val]\\""}, {"name": "禁飞区参数节名", "field": "No Fly Spot List", "type": "string", "remark": "备注：填写格式为：”[键名 = 键值]”，其中”+”表示增加该坐标，”-”表示删除该坐标，”=”表示修改该坐标为”=”后面的坐标。\\n\\"[lon, lat, alt]+\\"\\n\\"[lon, lat, alt]-\\"\\n\\"[lon1, lat1, alt1]=[lon2, lat2, alt2]\\""}, {"name": "配置开关参数节名", "field": "Config", "type": "string", "remark": "备注：填写格式为：”[键名 = 键值]”\\n\\"[file_cfg_sw = 1]\\"备注：值为1或0\\n\\"[auto_local_sw = 1]\\"备注：值为1或0"}, {"name": "参数保存", "field": "save", "type": "int", "remark": "1"}], "note": "备注：1.每个节名后面只能填写一个参数；\\n2.n为整数，对应档位；\\n3.val为字符串表示参数的值(double)，有效设置长度最大为15，超出只截取前15个字符；\\n4.禁飞区坐标删除及修改需要先查询当前配置文件中已有的坐标，然后通过查询的坐标进行操作(其中小数有效位数为6位)。\\n5.参数中的间隔符前后是否填写空白符由个人编码习惯决定，只要不是参数格式错误均可设置成功。\\n6.625 默认关闭：702 设 [file_cfg_sw = 1] 打开，打开后配置走 lure_file.txt。\\neg：\\nFF0052702{\\"Range Gear Setting\\":\\"[chn_delay[1] = 123.123456]\\"}\\nFF0052702{\\"Speed Gear Setting\\":\\"[sharp_speed[2] = 12.12345]\\"}\\nFF0052702{\\"Circle Gear Setting\\":\\"[radius = 123.12345677777]\\"}\\nFF0035702{\\"Circle Gear Setting\\":\\"[dir = 0]\\"}\\nFF0053702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]+\\"}\\nFF0053702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]-\\"}\\nFF0085702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]=[116.123456, 30.123456, 100.456]\\"}\\nFF0030702{\\"Config\\":\\"[file_cfg_sw = 1]\\"}\\nFF0032702{\\"Config\\":\\"[auto_local_sw = 1]\\"}\\nFF0010702{\\"save\\":1}", "examples": ["FF0052702{\\"Range Gear Setting\\":\\"[chn_delay[1] = 123.123456]\\"}", "FF0052702{\\"Speed Gear Setting\\":\\"[sharp_speed[2] = 12.12345]\\"}", "FF0052702{\\"Circle Gear Setting\\":\\"[radius = 123.12345677777]\\"}", "FF0035702{\\"Circle Gear Setting\\":\\"[dir = 0]\\"}", "FF0053702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]+\\"}", "FF0053702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]-\\"}", "FF0085702{\\"No Fly Spot List\\":\\"[116.413390, 39.91029, 200.0]=[116.123456, 30.123456, 100.456]\\"}", "FF0030702{\\"Config\\":\\"[file_cfg_sw = 1]\\"}", "FF0032702{\\"Config\\":\\"[auto_local_sw = 1]\\"}", "FF0010702{\\"save\\":1}"]}, {"title": "设置GNSS信号接收开关", "codes": ["627"], "appl": "627", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "接收开关", "field": "iGnssRecv", "type": "int", "remark": "0表示GNSS信号接收关闭，1表示GNSS信号接收打开"}], "note": "备注：\\n1.例：FF0015627{\\"iGnssRecv\\":1}", "examples": ["FF0015627{\\"iGnssRecv\\":1}"]}, {"title": "设置定点诱捕功能开", "codes": ["628"], "appl": "628", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "定点诱捕功能开", "field": "iFpdeFuncEn", "type": "int", "remark": "固定为1表示打开定点诱捕功能，后面的参数必填"}, {"name": "迫降时禁飞区位置经度", "field": "dbNoFlyLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "迫降时禁飞区位置纬度", "field": "dbNoFlyLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "迫降时禁飞区位置高度", "field": "dbNoFlyAlt", "type": "double", "remark": "高度(单位:米)"}, {"name": "迫降地点位置经度", "field": "dbFLandLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "迫降地点位置纬度", "field": "dbFLandLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "迫降地点位置高度", "field": "dbFLandAlt", "type": "double", "remark": "高度(单位:米)"}, {"name": "无人机当前位置经度", "field": "dbDroneLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "无人机当前位置纬度", "field": "dbDroneLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "无人机当前位置高度", "field": "dbDroneAlt", "type": "double", "remark": "高度(单位:米)"}, {"name": "设备部署位置经度", "field": "dbDevLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "设备部署位置纬度", "field": "dbDevLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "设备部署位置高度", "field": "dbDevAlt", "type": "double", "remark": "高度(单位:米)"}, {"name": "激活迫降的距离", "field": "dbDist", "type": "double", "remark": "距离(单位:米)"}, {"name": "驱离时的速度", "field": "fSpeed", "type": "double", "remark": "速度（m/s）"}, {"name": "频点信号开关", "field": "iFreqSignalEn", "type": "int", "remark": "对应bit：0-关，1-开\\nBit0:GPS-L1\\nBit1:BDS-B1I\\nBit2:GLO-G1\\nBit3:GAL-E1\\nBit4:GPS-L2\\nBit5:GLO-G2\\nBit6:GPS-L5\\nBit8:BDS-B3I\\nBit9:BDS-B1C\\nBit10:GAL-E5A\\nBit11:GAL-E5B\\nBit12:BDS-B2A\\nBit13:BDS-B2B\\nBit14:GAL-E6\\nBit16:NAVIC-L5\\nBit17:QZSS-L1CA\\nBit19:QZSS-L2C\\nBit20:QZSS-L5\\nBit21:GPS-L1C\\nBit22:NAVIC-S\\nBit23:NAVIC-L1\\nBit24:GLO-L1OC\\nBit25:GLO-L2OC\\nBit26:GPS-L1P\\nBit27:GPS-L2P"}], "note": "备注：\\n1.例：\\nFF0320628{\\"iFpdeFuncEn\\":1,\\"dbNoFlyLon\\":104.0759937,\\"dbNoFlyLat\\":30.5611823,\\"dbNoFlyAlt\\":320,\\"dbFLandLon\\":104.0759937,\\"dbFLandLat\\":30.5611823,\\"dbFLandAlt\\":320,\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320,\\"dbDevLon\\":104.0759937,\\"dbDevLat\\":30.5611823,\\"dbDevAlt\\":320,\\"dbDist\\":10,\\"fSpeed\\":10.0,\\"iFreqSignalEn\\":15}", "examples": ["FF0320628{\\"iFpdeFuncEn\\":1,\\"dbNoFlyLon\\":104.0759937,\\"dbNoFlyLat\\":30.5611823,\\"dbNoFlyAlt\\":320,\\"dbFLandLon\\":104.0759937,\\"dbFLandLat\\":30.5611823,\\"dbFLandAlt\\":320,\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320,\\"dbDevLon\\":104.0759937,\\"dbDevLat\\":30.5611823,\\"dbDevAlt\\":320,\\"dbDist\\":10,\\"fSpeed\\":10.0,\\"iFreqSignalEn\\":15}"]}, {"title": "定点诱捕更新无人机实时位置", "codes": ["629"], "appl": "629", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "无人机实时位置经度", "field": "dbDroneLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "无人机实时位置纬度", "field": "dbDroneLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "无人机实时位置高度", "field": "dbDroneAlt", "type": "double", "remark": "高度(单位:米)"}], "note": "备注：\\n1.例：FF0067629{\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320}", "examples": ["FF0067629{\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320}"]}, {"title": "设置系统为自由模式（关闭定点诱捕切换为诱骗控制）", "codes": ["630"], "appl": "630", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "自由模式", "field": "iFreeMode", "type": "int", "remark": "固定为1"}], "note": "备注：\\n1.例：FF0015630{\\"iFreeMode\\":1}", "examples": ["FF0015630{\\"iFreeMode\\":1}"]}, {"title": "设置网络参数信息", "codes": ["700"], "appl": "700", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "IP地址", "field": "sIP", "type": "string", "remark": "更新IP信息，例：“192.168.10.230”"}, {"name": "MASK子网掩码", "field": "sMASK", "type": "string", "remark": "更新MASK信息，例：“255.255.255.0”"}, {"name": "GATE网关", "field": "sGATE", "type": "string", "remark": "更新GATE信息，例：“192.168.10.1”"}], "note": "备注：\\n1.例：FF0071700{\\"sIP\\":\\"192.168.10.230\\",\\"sMASK\\":\\"255.255.255.0\\",\\"sGATE\\":\\"192.168.10.1\\"}", "examples": ["FF0071700{\\"sIP\\":\\"192.168.10.230\\",\\"sMASK\\":\\"255.255.255.0\\",\\"sGATE\\":\\"192.168.10.1\\"}"]}, {"title": "设置垂直运动参数", "codes": ["701"], "appl": "701", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "垂直运动速度", "field": "fVertSpeed", "type": "float", "remark": "单位：m/s"}, {"name": "垂直运动方向", "field": "iVertDir", "type": "int", "remark": "方向0：向上，1：向下"}], "note": "备注：1.例：FF0032701{\\"fVertSpeed\\":10.5,\\"iVertDir\\":0}", "examples": ["FF0032701{\\"fVertSpeed\\":10.5,\\"iVertDir\\":0}"]}, {"title": "设置运动模式开关", "codes": ["704"], "appl": "704", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "运动模式开关", "field": "iSwitchSportMode", "type": "int", "remark": "0：关闭，1：打开"}, {"name": "直线运动模式角度", "field": "fHeadMoveAngle", "type": "float", "remark": "0~360度"}, {"name": "圆周运动模式方向", "field": "iCircleMoveDir", "type": "int", "remark": "0表示顺时针，1表示逆时针"}], "note": "备注：1.例：直线运动模式，角度90度\\nFF0042704{\\"iSwitchSportMode\\":1,\\"fHeadMoveAngle\\":90}\\n注：fHeadMoveAngle和iCircleMoveDir两个字段互斥", "examples": ["FF0042704{\\"iSwitchSportMode\\":1,\\"fHeadMoveAngle\\":90}"]}, {"title": "发射超时保护配置", "codes": ["705"], "appl": "705", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "发射模式", "field": "iEmitMode", "type": "int", "remark": "0:常规（用户主动控制信号发射开和关）\\n1:巡检功能（自适应检测关闭发射）"}, {"name": "自适应检测时间", "field": "iTime", "type": "int", "remark": "单位：秒，6~600s，默认10s"}], "note": "备注：1.例：FF0015705{\\"iEmitMode\\":1}\\n注意：当 iEmitMode=1 时，需周期性发送“发射状态保持心跳（706）”；超过 iTime 未收到心跳，设备自动关闭发射信号。", "examples": ["FF0015705{\\"iEmitMode\\":1}"]}, {"title": "发射状态保持心跳", "codes": ["706"], "appl": "706", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "用户心跳", "field": "iUserHeartBeat", "type": "int", "remark": "默认为1"}], "note": "备注：1.例：FF0020706{\\"iUserHeartBeat\\":1}\\n注意：本命令仅在“设置发射巡检模式（705）”中 iEmitMode=1 时有效，用于维持设备发射状态。", "examples": ["FF0020706{\\"iUserHeartBeat\\":1}"]}, {"title": "设置开关低功耗", "codes": ["707"], "appl": "707", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "低功耗模式开关", "field": "iLowPowerSw", "type": "int", "remark": "0:退出低功耗模式\\n1:进入低功耗模式"}], "note": "备注：1.例：FF0017707{\\"iLowPowerSw\\":1}", "examples": ["FF0017707{\\"iLowPowerSw\\":1}"]}, {"title": "设置协议版本类型", "codes": ["708"], "appl": "708", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "设置协议类型", "field": "iProtocolType", "type": "int", "remark": "0:表示B2多频点协议\\n1:表示B2 4频点协议\\n2:表示B1多频点协议\\n3:表示B1 4频点协议\\n4:表示B4协议"}], "note": "备注：1.例：FF0019708{\\"iProtocolType\\":4}", "examples": ["FF0019708{\\"iProtocolType\\":4}"]}, {"title": "设置诱骗模式", "codes": ["709"], "appl": "709", "cat": "control", "catlabel": "控制下发", "dir": "上位机 → 设备", "fields": [{"name": "设置诱骗模式", "field": "iDecepMode", "type": "int", "remark": "0:表示诱骗模式1\\n1:表示诱骗模式2"}], "note": "备注：1.例：FF0016709{\\"iDecepMode\\":0}", "examples": ["FF0016709{\\"iDecepMode\\":0}"]}, {"title": "控制命令反馈（通用格式）", "codes": ["+50"], "appl": "反馈编号 = 下发编号 + 50", "cat": "feedback", "catlabel": "控制反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}], "note": "备注：1.例：FF0051655{\\"sDevNum\\":\\"47583301a36e59a5\\",\\"iState\\":1}", "examples": ["FF0051655{\\"sDevNum\\":\\"47583301a36e59a5\\",\\"iState\\":1}"]}, {"title": "查询系统版本信息", "codes": ["631"], "appl": "631", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "系统版本", "field": "sSysVer", "type": "string", "remark": "“SYSVER”"}], "note": "备注：1.例：FF0020631{\\"sSysVer\\":\\"SYSVER\\"}", "examples": ["FF0020631{\\"sSysVer\\":\\"SYSVER\\"}"]}, {"title": "查询网络配置信息", "codes": ["632"], "appl": "632", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "网络配置", "field": "sNetSet", "type": "string", "remark": "“NETSET”"}], "note": "备注：1.例：FF0020632{\\"sNetSet\\":\\"NETSET\\"}\\n说明：通过向局域网内广播此命令（UDP广播，端口为9999），设备将向上位机反馈网络配置信息，以便于上位机与设备不在同一网段时，快速获取设备网络配置信息。", "examples": ["FF0020632{\\"sNetSet\\":\\"NETSET\\"}"]}, {"title": "查询诱骗控制参数", "codes": ["736"], "appl": "736-通用产品指令；别名：便携式编号 633、信号源编号 634", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "运行状态查询", "field": "iDevRunRequest", "type": "int", "remark": "1:诱骗设备运行状态查询"}, {"name": "信号发射状态查询", "field": "iDevEmitRequest", "type": "int", "remark": "1:诱骗设备发射状态查询"}, {"name": "信号接收状态查询", "field": "iDevRcvRequest", "type": "int", "remark": "1:诱骗设备信号接收状态查询"}, {"name": "设备告警状态查询", "field": "iDevWarnRequest", "type": "int", "remark": "1:诱骗设备告警状态查询"}, {"name": "设备工作模式查询", "field": "iDevModeRequest", "type": "int", "remark": "1:诱骗设备工作模式查询(诱骗模式)"}, {"name": "设备朝向角度查询", "field": "iDevHeadingRequest", "type": "int", "remark": "诱骗设备朝向查询，0~360°"}, {"name": "驱离方向查询", "field": "iDevExpelAngle", "type": "int", "remark": "1:设备工作模式为驱离时有效，0~360"}, {"name": "信号功率挡位查询", "field": "iDevPowerGearRequest", "type": "int", "remark": "1:诱骗设备功率挡位查询"}, {"name": "诱骗速度挡位查询", "field": "iDevSpeedGearRequest", "type": "int", "remark": "1:诱骗设备速度挡位查询"}], "note": "备注：1.例：FF0021736{\\"iDevEmitRequest\\":1}\\n2.支持同时查询所有状态", "examples": ["FF0021736{\\"iDevEmitRequest\\":1}"]}, {"title": "查询配置文件参数", "codes": ["737"], "appl": "737-通用产品指令；别名：便携式编号 634", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "配置文件诱骗参数查询", "field": "iLureParmRequest", "type": "int", "remark": "1:诱骗参数查询"}, {"name": "配置文件禁飞区参数查询", "field": "iNoFlyParmRequest", "type": "int", "remark": "1:禁飞区参数查询"}, {"name": "配置开关参数查询", "field": "iConfigSwitchParmRequest", "type": "Int", "remark": "1:配置开关参数查询"}], "note": "备注：1.例：FF0022737{\\"iLureParmRequest\\":1}\\n      2.例：FF0023737{\\"iNoFlyParmRequest\\":1}\\n      3.例：FF0030737{\\"iConfigSwitchParmRequest\\":1}\\n      4.禁飞区最大有效个数为80个\\n      5.当禁飞区坐标个数超过(80/2)个，应答时会自动进行分包，第二个包包头格式为FFXXXX787，随后为禁飞区位置信息。\\n注意：若同时查询两个参数时，反馈时会自动分为两个包，从而避免文件数据过多导致应答失败。", "examples": ["FF0022737{\\"iLureParmRequest\\":1}", "FF0023737{\\"iNoFlyParmRequest\\":1}", "FF0030737{\\"iConfigSwitchParmRequest\\":1}"]}, {"title": "查询卫星星座信息", "codes": ["635"], "appl": "635", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002635{}", "examples": ["FF0002635{}"]}, {"title": "查询心跳巡检信息", "codes": ["636"], "appl": "636", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002636{}", "examples": ["FF0002636{}"]}, {"title": "查询系统模式及运行阶段", "codes": ["637"], "appl": "637", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002637{}", "examples": ["FF0002637{}"]}, {"title": "查询无人机当前位置", "codes": ["638"], "appl": "638", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002638{}", "examples": ["FF0002638{}"]}, {"title": "查询系统芯片温度", "codes": ["731"], "appl": "731", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002731{}", "examples": ["FF0002731{}"]}, {"title": "查询接收机状态", "codes": ["732"], "appl": "732", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002732{}", "examples": ["FF0002732{}"]}, {"title": "查询系统硬件状态", "codes": ["733"], "appl": "733", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002733{}", "examples": ["FF0002733{}"]}, {"title": "查询天线状态", "codes": ["734"], "appl": "734", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002734{}", "examples": ["FF0002734{}"]}, {"title": "查询垂直运动参数", "codes": ["735"], "appl": "735", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002735{}", "examples": ["FF0002735{}"]}, {"title": "查询接收卫星星座信息", "codes": ["738"], "appl": "738", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002738{}", "examples": ["FF0002738{}"]}, {"title": "查询频点信息", "codes": ["739"], "appl": "739", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "GPS-L2C频点信息", "field": "iFreqInfoReqL2", "type": "int", "remark": "1:查询GPS-L2C频点信息"}, {"name": "GLO-G2频点信息", "field": "iFreqInfoReqG2", "type": "int", "remark": "1:查询GLO-G2频点信息"}, {"name": "GPS-L5频点信息", "field": "iFreqInfoReqL5", "type": "int", "remark": "1:查询GPS-L5频点信息"}, {"name": "BDS-B2I频点信息", "field": "iFreqInfoReqB2I", "type": "int", "remark": "1:查询BDS-B2I频点信息"}, {"name": "BDS-B3I频点信息", "field": "iFreqInfoReqB3I", "type": "int", "remark": "1:查询BDS-B3I频点信息"}, {"name": "BDS-B1C频点信息", "field": "iFreqInfoReqB1C", "type": "int", "remark": "1:查询BDS-B1C频点信息"}, {"name": "GAL-E5A频点信息", "field": "iFreqInfoReqE5A", "type": "int", "remark": "1:查询GAL-E5A频点信息"}, {"name": "GAL-E5B频点信息", "field": "iFreqInfoReqE5B", "type": "int", "remark": "1:查询GAL-E5B频点信息"}, {"name": "BDS-B2A频点信息", "field": "iFreqInfoReqB2A", "type": "int", "remark": "1:查询BDS-B2A频点信息"}, {"name": "BDS-B2B频点信息", "field": "iFreqInfoReqB2B", "type": "int", "remark": "1:查询BDS-B2B频点信息"}, {"name": "GAL-E6频点信息", "field": "iFreqInfoReqE6", "type": "int", "remark": "1:查询GAL-E6频点信息"}, {"name": "GLO-G3频点信息", "field": "iFreqInfoReqG3", "type": "int", "remark": "1:查询GLO-G3频点信息"}, {"name": "NAVIC-L5频点信息", "field": "iFreqInfoReqNAVICL5", "type": "int", "remark": "1:查询NAVIC-L5频点信息"}, {"name": "QZSS-L1CA频点信息", "field": "iFreqInfoReqQZSSL1CA", "type": "int", "remark": "1:查询QZSS-L1CA频点信息"}, {"name": "QZSS-L1C频点信息", "field": "iFreqInfoReqQZSSL1C", "type": "int", "remark": "1:查询QZSS-L1C频点信息"}, {"name": "QZSS-L2C频点信息", "field": "iFreqInfoReqQZSSL2C", "type": "int", "remark": "1:查询QZSS-L2C频点信息"}, {"name": "QZSS-L5频点信息", "field": "iFreqInfoReqQZSSL5", "type": "int", "remark": "1:查询QZSS-L5频点信息"}, {"name": "GPS-L1C频点信息", "field": "iFreqInfoReqL1C", "type": "int", "remark": "1:查询GPS-L1C频点信息"}, {"name": "NAVIC-S频点信息", "field": "iFreqInfoReqNAVICS", "type": "int", "remark": "1:查询NAVIC-S频点信息"}, {"name": "NAVIC-L1频点信息", "field": "iFreqInfoReqNAVICL1", "type": "int", "remark": "1:查询NAVIC-L1频点信息"}, {"name": "GLO-L1OC频点信息", "field": "iFreqInfoReqGLOL1OC", "type": "int", "remark": "1:查询GLO-L1OC频点信息"}, {"name": "GLO-L2OC频点信息", "field": "iFreqInfoReqGLOL2OC", "type": "int", "remark": "1:查询GLO-L2OC频点信息"}, {"name": "GPS-L1P频点信息", "field": "iFreqInfoReqGPSL1P", "type": "int", "remark": "1:查询GPS-L1P频点信息"}, {"name": "GPS-L2P频点信息", "field": "iFreqInfoReqGPSL2P", "type": "int", "remark": "1:查询GPS-L2P频点信息"}], "note": "备注：1.例：FF0020739{\\"iFreqInfoReqL2\\":1}", "examples": ["FF0020739{\\"iFreqInfoReqL2\\":1}"]}, {"title": "查询系统支持频点信息", "codes": ["740"], "appl": "740", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002740{}", "examples": ["FF0002740{}"]}, {"title": "查询射频输出频点信息", "codes": ["741"], "appl": "741", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "RF输出频点信息", "field": "iFreqInfoReqRF", "type": "int", "remark": "1:查询射频1输出频点信息\\n2:查询射频2输出频点信息\\n3:查询射频3输出频点信息\\n4:查询射频4输出频点信息\\n5:查询射频5输出频点信息\\n6:查询射频6输出频点信息\\n7:查询射频7输出频点信息\\n8:查询射频8输出频点信息"}], "note": "备注：1.例：FF0020741{\\"iFreqInfoReqRF\\":1}", "examples": ["FF0020741{\\"iFreqInfoReqRF\\":1}"]}, {"title": "查询实时星历与推算星历频点信息", "codes": ["742"], "appl": "742", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [{"name": "星历信息", "field": "iEphInfoReq", "type": "int", "remark": "1:查询实时星历频点信息\\n2:查询推算星历频点信息"}], "note": "备注：1.例：FF0017742{\\"iEphInfoReq\\":1}", "examples": ["FF0017742{\\"iEphInfoReq\\":1}"]}, {"title": "查询运行模式", "codes": ["743"], "appl": "743", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002743{}", "examples": ["FF0002743{}"]}, {"title": "查询电子围栏状态信息", "codes": ["744"], "appl": "744", "cat": "query", "catlabel": "查询下发", "dir": "上位机 → 设备", "fields": [], "note": "示例：FF0002744{}", "examples": ["FF0002744{}"]}, {"title": "查询系统版本信息，命令反馈", "codes": ["681"], "appl": "681", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "ARM版本号", "field": "sARMVer", "type": "string", "remark": "格式为主版本号.次版本号.子版本号，例如1.1.12表示主版本号为1，次版本号为1，子版本号为12"}, {"name": "FPGA版本号", "field": "sFPGAVer", "type": "string", "remark": "格式为主版本号.次版本号.子版本号，例如1.5.50表示主版本号为1，次版本号为5，子版本号为50"}, {"name": "CPU使用率", "field": "fCPUUsage", "type": "float", "remark": "单位：%"}, {"name": "授权信息1", "field": "iAuthInfoA", "type": "int", "remark": "0表示未授权，1表示已授权"}, {"name": "授权信息2", "field": "iAuthInfoF", "type": "int", "remark": "0表示未授权，1表示已授权"}], "note": "备注：1.例：\\nFF0135681{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"sARMVer\\":\\"1.1.12\\",\\"sFPGAVer\\":\\"1.5.50\\",\\"fCPUUsage\\":2.4515676498413086,\\"iAuthInfoA\\":1,\\"iAuthInfoF\\":1}", "examples": ["FF0135681{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"sARMVer\\":\\"1.1.12\\",\\"sFPGAVer\\":\\"1.5.50\\",\\"fCPUUsage\\":2.4515676498413086,\\"iAuthInfoA\\":1,\\"iAuthInfoF\\":1}"]}, {"title": "查询网络配置信息，命令反馈", "codes": ["682"], "appl": "682", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "设备MAC地址", "field": "sMAC", "type": "string", "remark": ""}, {"name": "设备IP地址", "field": "sIP", "type": "string", "remark": ""}, {"name": "设备子网掩码", "field": "sMASK", "type": "string", "remark": ""}, {"name": "设备网关", "field": "sGATEWAY", "type": "string", "remark": ""}, {"name": "发送IP地址1", "field": "sSendIP1", "type": "string", "remark": ""}, {"name": "协议类型", "field": "iProtocolType", "type": "int", "remark": "0表示B2多频点协议\\n1表示B2 4频点协议\\n2表示B1多频点协议\\n3表示B1 4频点协议\\n4表示B4协议"}, {"name": "设备类型", "field": "iDevType", "type": "int", "remark": "0:诱骗设备\\n1:干扰设备\\n2:诱骗+干扰设备"}, {"name": "网络连接状态", "field": "iNetConnectSta", "type": "int", "remark": "0:未建立连接\\n1:已建立连接"}], "note": "备注：1.例：\\nFF0169682{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"sMAC\\":\\"00:5E:35:2C:4E:5F\\",\\"sIP\\":\\"192.168.10.118\\",\\"sMASK\\":\\"255.255.255.0\\",\\"sGATEWAY\\":\\"192.168.10.1\\",\\"sSendIP1\\":\\"192.168.10.100\\"}", "examples": ["FF0169682{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"sMAC\\":\\"00:5E:35:2C:4E:5F\\",\\"sIP\\":\\"192.168.10.118\\",\\"sMASK\\":\\"255.255.255.0\\",\\"sGATEWAY\\":\\"192.168.10.1\\",\\"sSendIP1\\":\\"192.168.10.100\\"}"]}, {"title": "查询诱骗控制参数，命令反馈", "codes": ["786"], "appl": "786-通用产品指令；别名：便携式编号 683、信号源编号 684", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "运行状态查询", "field": "iDevRunRequest", "type": "int", "remark": "0:未知状态\\n1:正在初始化\\n2:初始化完成"}, {"name": "信号发射状态查询", "field": "iDevEmitRequest", "type": "int", "remark": "0:信号关闭\\n1:干扰信号发射\\n2:诱骗信号发射"}, {"name": "信号接收状态查询", "field": "iDevRcvRequest", "type": "int", "remark": "0:无法接收卫星信号\\n1:跟踪且星历不足\\n2:跟踪或星历不足\\n3:锁定且星历充足"}, {"name": "设备告警状态查询", "field": "iDevWarnRequest", "type": "int", "remark": "0:设备正常\\n1:未检测到天线\\n2:设备异常(RF,FPGA,接收机)"}, {"name": "设备朝向角度查询", "field": "iDevHeadingRequest", "type": "int", "remark": "诱骗设备朝向查询，0~360°"}, {"name": "驱离方向查询", "field": "iDevExpelAngle", "type": "int", "remark": "0~360"}, {"name": "设备工作模式查询", "field": "iDevModeRequest", "type": "int", "remark": "0:未知模式\\n1:压制干扰\\n2:驱离模式(3~5保留)\\n6:圆周运动\\n7:迫降"}, {"name": "信号功率挡位查询", "field": "iDevPowerGearRequest", "type": "int", "remark": "1:一档(默认)\\n2:二档\\n3:三档\\n4:四档\\n5:五档"}, {"name": "诱骗速度挡位查询", "field": "iDevSpeedGearRequest", "type": "int", "remark": "1:一档(默认档位)\\n2:二档\\n3:三档(坠机档位)"}], "note": "备注：1.例：\\nFF0189786{\\"sDevNum\\":\\"475833016E4CA801\\",\\"iDevRunRequest\\":1,\\"iDevEmitRequest\\":0,\\"iDevRcvRequest\\":2,\\"iDevWarnRequest\\":0,\\"iDevModeRequest\\":0,\\"iDevPowerGearRequest\\":1,\\"iDevSpeedGearRequest\\":1,\\"iState\\":1}", "examples": ["FF0189786{\\"sDevNum\\":\\"475833016E4CA801\\",\\"iDevRunRequest\\":1,\\"iDevEmitRequest\\":0,\\"iDevRcvRequest\\":2,\\"iDevWarnRequest\\":0,\\"iDevModeRequest\\":0,\\"iDevPowerGearRequest\\":1,\\"iDevSpeedGearRequest\\":1,\\"iState\\":1}"]}, {"title": "查询配置文件参数，命令反馈", "codes": ["787"], "appl": "787-通用产品指令；别名：便携式编号 684", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "配置文件诱骗参数查询", "field": "LureParmRequestAck", "type": "string", "remark": "备注：应答内容如下，其中n表示档位，为整数：\\n功率档位参数(1 <= n <= 5)：\\n\\"chn_delay[n]\\":\\"val\\"\\n\\"power_atten[n]\\":\\"val\\"\\n\\"out_dist[n]\\":\\"val\\"\\n速度档位参数(1 <= n <= 3)：\\n\\"sharp_speed[n]\\":\\"val\\"\\n圆周诱导参数：\\n\\"radius\\":\\"val\\"\\n\\"shift_dist\\":\\"val\\"\\n\\"shift_dir\\":\\"val\\"\\n\\"dir\\":\\"val\\"\\n\\"user_alt\\":\\"val\\""}, {"name": "配置文件禁飞区参数查询", "field": "NoFlyParmRequestAck", "type": "string", "remark": "备注：应答内容如下，其中n表示下标，为整数(0 < n < 80),num为位置个数，为整数(0 < num < 80)：\\n\\"NoFlyPointNum\\":\\"num\\"\\n\\"point[0]\\":\\"lon, lat, alt\\"\\n...\\n\\"point[n]\\":\\"lon, lat, alt\\""}, {"name": "配置开关参数查询", "field": "ConfigSwitchParmRequestAck", "type": "string", "remark": "\\"file_cfg_sw\\":\\"true\\"\\n\\"auto_local_sw\\":\\"true\\""}], "note": "备注：例：\\nFF0103787{\\"sDevNum\\":\\"475833018D69E01D\\",\\"iState\\":1,\\"NoFlyPointNum\\":1,\\"point[0]\\":\\"39.910292, 116.413390, 200.123\\"}\\nFF0649787{\\"sDevNum\\":\\"475833018D69E01D\\",\\"iState\\":1,\\"chn_delay[1]\\":\\"123.123459\\",\\"power_atten[1]\\":\\"40.000000\\",\\"out_dist[1]\\":\\"0.100000\\",\\"chn_delay[2]\\":\\"-600.000000\\",\\"power_atten[2]\\":\\"123456792.000000\\",\\"out_dist[2]\\":\\"0.200000\\",\\"chn_delay[3]\\":\\"-900.000000\\",\\"power_atten[3]\\":\\"20.000000\\",\\"out_dist[3]\\":\\"0.300000\\",\\"chn_delay[4]\\":\\"-1200.000000\\",\\"power_atten[4]\\":\\"10.000000\\",\\"out_dist[4]\\":\\"0.400000\\",\\"chn_delay[5]\\":\\"-1500.000000\\",\\"power_atten[5]\\":\\"0.000000\\",\\"out_dist[5]\\":\\"0.500000\\",\\"sharp_speed[1]\\":\\"5.000000\\",\\"sharp_speed[2]\\":\\"10.000000\\",\\"sharp_speed[3]\\":\\"20.000000\\",\\"radius\\":\\"123.123459\\",\\"shift_dist\\":\\"0.500000\\",\\"shift_dir\\":\\"1.000000\\",\\"dir\\":\\"1\\",\\"user_alt\\":\\"100.000\\"}", "examples": ["FF0103787{\\"sDevNum\\":\\"475833018D69E01D\\",\\"iState\\":1,\\"NoFlyPointNum\\":1,\\"point[0]\\":\\"39.910292, 116.413390, 200.123\\"}", "FF0649787{\\"sDevNum\\":\\"475833018D69E01D\\",\\"iState\\":1,\\"chn_delay[1]\\":\\"123.123459\\",\\"power_atten[1]\\":\\"40.000000\\",\\"out_dist[1]\\":\\"0.100000\\",\\"chn_delay[2]\\":\\"-600.000000\\",\\"power_atten[2]\\":\\"123456792.000000\\",\\"out_dist[2]\\":\\"0.200000\\",\\"chn_delay[3]\\":\\"-900.000000\\",\\"power_atten[3]\\":\\"20.000000\\",\\"out_dist[3]\\":\\"0.300000\\",\\"chn_delay[4]\\":\\"-1200.000000\\",\\"power_atten[4]\\":\\"10.000000\\",\\"out_dist[4]\\":\\"0.400000\\",\\"chn_delay[5]\\":\\"-1500.000000\\",\\"power_atten[5]\\":\\"0.000000\\",\\"out_dist[5]\\":\\"0.500000\\",\\"sharp_speed[1]\\":\\"5.000000\\",\\"sharp_speed[2]\\":\\"10.000000\\",\\"sharp_speed[3]\\":\\"20.000000\\",\\"radius\\":\\"123.123459\\",\\"shift_dist\\":\\"0.500000\\",\\"shift_dir\\":\\"1.000000\\",\\"dir\\":\\"1\\",\\"user_alt\\":\\"100.000\\"}"]}, {"title": "查询模拟卫星星座信息，命令反馈", "codes": ["685"], "appl": "685", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "GPS卫星星座信息", "field": "gpsSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}, {"name": "BDS卫星星座信息", "field": "bdsSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}, {"name": "GLO卫星星座信息", "field": "gloSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}, {"name": "GAL卫星星座信息", "field": "galSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}, {"name": "NAVIC卫星星座信息", "field": "navicSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}, {"name": "QZSS卫星星座信息", "field": "qzssSatInfo", "type": "Array", "remark": "每个元素为单个卫星信息，\\n字段“prn”表示卫星PRN号，字段“el”表示卫星仰角，字段“az”表示卫星方位角，元素个数最大为24"}], "note": "备注：1.例：\\nFF1537685{\\"gpsSatInfo\\":[{\\"prn\\":23,\\"el\\":67,\\"az\\":28},{\\"prn\\":24,\\"el\\":49,\\"az\\":53},{\\"prn\\":18,\\"el\\":46,\\"az\\":181},{\\"prn\\":10,\\"el\\":40,\\"az\\":323},{\\"prn\\":32,\\"el\\":35,\\"az\\":271},{\\"prn\\":15,\\"el\\":16,\\"az\\":62},{\\"prn\\":12,\\"el\\":12,\\"az\\":116},{\\"prn\\":28,\\"el\\":9,\\"az\\":208},{\\"prn\\":25,\\"el\\":8,\\"az\\":154},{\\"prn\\":27,\\"el\\":5,\\"az\\":277}],\\"bdsSatInfo\\":[{\\"prn\\":39,\\"el\\":73,\\"az\\":160},{\\"prn\\":16,\\"el\\":72,\\"az\\":174},{\\"prn\\":13,\\"el\\":71,\\"az\\":26},{\\"prn\\":8,\\"el\\":66,\\"az\\":63},{\\"prn\\":6,\\"el\\":64,\\"az\\":188},{\\"prn\\":56,\\"el\\":63,\\"az\\":342},{\\"prn\\":38,\\"el\\":60,\\"az\\":79},{\\"prn\\":14,\\"el\\":57,\\"az\\":356},{\\"prn\\":9,\\"el\\":53,\\"az\\":193},{\\"prn\\":42,\\"el\\":53,\\"az\\":27},{\\"prn\\":24,\\"el\\":40,\\"az\\":142},{\\"prn\\":33,\\"el\\":38,\\"az\\":302},{\\"prn\\":43,\\"el\\":37,\\"az\\":229},{\\"prn\\":50,\\"el\\":37,\\"az\\":58},{\\"prn\\":26,\\"el\\":36,\\"az\\":72},{\\"prn\\":28,\\"el\\":25,\\"az\\":289},{\\"prn\\":11,\\"el\\":20,\\"az\\":197},{\\"prn\\":34,\\"el\\":14,\\"az\\":183},{\\"prn\\":21,\\"el\\":11,\\"az\\":82},{\\"prn\\":45,\\"el\\":6,\\"az\\":40}],\\"gloSatInfo\\":[{\\"prn\\":22,\\"el\\":68,\\"az\\":281},{\\"prn\\":7,\\"el\\":52,\\"az\\":337},{\\"prn\\":20,\\"el\\":48,\\"az\\":280},{\\"prn\\":5,\\"el\\":43,\\"az\\":334},{\\"prn\\":4,\\"el\\":32,\\"az\\":40},{\\"prn\\":14,\\"el\\":32,\\"az\\":66},{\\"prn\\":15,\\"el\\":31,\\"az\\":130},{\\"prn\\":8,\\"el\\":29,\\"az\\":273},{\\"prn\\":6,\\"el\\":26,\\"az\\":36},{\\"prn\\":19,\\"el\\":26,\\"az\\":197},{\\"prn\\":23,\\"el\\":25,\\"az\\":328},{\\"prn\\":9,\\"el\\":15,\\"az\\":115}],\\"galSatInfo\\":[{\\"prn\\":7,\\"el\\":75,\\"az\\":357},{\\"prn\\":26,\\"el\\":70,\\"az\\":317},{\\"prn\\":15,\\"el\\":68,\\"az\\":261},{\\"prn\\":3,\\"el\\":63,\\"az\\":0},{\\"prn\\":8,\\"el\\":40,\\"az\\":269},{\\"prn\\":29,\\"el\\":39,\\"az\\":240},{\\"prn\\":34,\\"el\\":38,\\"az\\":170},{\\"prn\\":13,\\"el\\":25,\\"az\\":318},{\\"prn\\":5,\\"el\\":22,\\"az\\":51},{\\"prn\\":33,\\"el\\":20,\\"az\\":321},{\\"prn\\":25,\\"el\\":13,\\"az\\":109},{\\"prn\\":24,\\"el\\":5,\\"az\\":61}]}", "examples": ["FF1537685{\\"gpsSatInfo\\":[{\\"prn\\":23,\\"el\\":67,\\"az\\":28},{\\"prn\\":24,\\"el\\":49,\\"az\\":53},{\\"prn\\":18,\\"el\\":46,\\"az\\":181},{\\"prn\\":10,\\"el\\":40,\\"az\\":323},{\\"prn\\":32,\\"el\\":35,\\"az\\":271},{\\"prn\\":15,\\"el\\":16,\\"az\\":62},{\\"prn\\":12,\\"el\\":12,\\"az\\":116},{\\"prn\\":28,\\"el\\":9,\\"az\\":208},{\\"prn\\":25,\\"el\\":8,\\"az\\":154},{\\"prn\\":27,\\"el\\":5,\\"az\\":277}],\\"bdsSatInfo\\":[{\\"prn\\":39,\\"el\\":73,\\"az\\":160},{\\"prn\\":16,\\"el\\":72,\\"az\\":174},{\\"prn\\":13,\\"el\\":71,\\"az\\":26},{\\"prn\\":8,\\"el\\":66,\\"az\\":63},{\\"prn\\":6,\\"el\\":64,\\"az\\":188},{\\"prn\\":56,\\"el\\":63,\\"az\\":342},{\\"prn\\":38,\\"el\\":60,\\"az\\":79},{\\"prn\\":14,\\"el\\":57,\\"az\\":356},{\\"prn\\":9,\\"el\\":53,\\"az\\":193},{\\"prn\\":42,\\"el\\":53,\\"az\\":27},{\\"prn\\":24,\\"el\\":40,\\"az\\":142},{\\"prn\\":33,\\"el\\":38,\\"az\\":302},{\\"prn\\":43,\\"el\\":37,\\"az\\":229},{\\"prn\\":50,\\"el\\":37,\\"az\\":58},{\\"prn\\":26,\\"el\\":36,\\"az\\":72},{\\"prn\\":28,\\"el\\":25,\\"az\\":289},{\\"prn\\":11,\\"el\\":20,\\"az\\":197},{\\"prn\\":34,\\"el\\":14,\\"az\\":183},{\\"prn\\":21,\\"el\\":11,\\"az\\":82},{\\"prn\\":45,\\"el\\":6,\\"az\\":40}],\\"gloSatInfo\\":[{\\"prn\\":22,\\"el\\":68,\\"az\\":281},{\\"prn\\":7,\\"el\\":52,\\"az\\":337},{\\"prn\\":20,\\"el\\":48,\\"az\\":280},{\\"prn\\":5,\\"el\\":43,\\"az\\":334},{\\"prn\\":4,\\"el\\":32,\\"az\\":40},{\\"prn\\":14,\\"el\\":32,\\"az\\":66},{\\"prn\\":15,\\"el\\":31,\\"az\\":130},{\\"prn\\":8,\\"el\\":29,\\"az\\":273},{\\"prn\\":6,\\"el\\":26,\\"az\\":36},{\\"prn\\":19,\\"el\\":26,\\"az\\":197},{\\"prn\\":23,\\"el\\":25,\\"az\\":328},{\\"prn\\":9,\\"el\\":15,\\"az\\":115}],\\"galSatInfo\\":[{\\"prn\\":7,\\"el\\":75,\\"az\\":357},{\\"prn\\":26,\\"el\\":70,\\"az\\":317},{\\"prn\\":15,\\"el\\":68,\\"az\\":261},{\\"prn\\":3,\\"el\\":63,\\"az\\":0},{\\"prn\\":8,\\"el\\":40,\\"az\\":269},{\\"prn\\":29,\\"el\\":39,\\"az\\":240},{\\"prn\\":34,\\"el\\":38,\\"az\\":170},{\\"prn\\":13,\\"el\\":25,\\"az\\":318},{\\"prn\\":5,\\"el\\":22,\\"az\\":51},{\\"prn\\":33,\\"el\\":20,\\"az\\":321},{\\"prn\\":25,\\"el\\":13,\\"az\\":109},{\\"prn\\":24,\\"el\\":5,\\"az\\":61}]}"]}, {"title": "查询系统模式及运行阶段，命令反馈", "codes": ["687"], "appl": "687", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功"}, {"name": "系统模式", "field": "iSysModeRequest", "type": "int", "remark": "1:自由选择模式\\n2:定点诱捕模式"}, {"name": "定点诱捕工作状态", "field": "iFpdeStaRequest", "type": "int", "remark": "1:方向诱导\\n2:迫降"}], "note": "备注：1.例：\\nFF0081687{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iSysModeRequest\\":2,\\"iFpdeStaRequest\\":1}", "examples": ["FF0081687{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iSysModeRequest\\":2,\\"iFpdeStaRequest\\":1}"]}, {"title": "查询无人机当前位置，命令反馈", "codes": ["688"], "appl": "688", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "无人机位置经度", "field": "dbDroneLon", "type": "double", "remark": "经度(正:东经；负:西经；单位:度)"}, {"name": "无人机位置纬度", "field": "dbDroneLat", "type": "double", "remark": "纬度(正:北纬；负:南纬；单位:度)"}, {"name": "无人机位置高度", "field": "dbDroneAlt", "type": "double", "remark": "高度(单位:米)"}], "note": "备注：\\n1.例：FF0067688{\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320}", "examples": ["FF0067688{\\"dbDroneLon\\":104.0759937,\\"dbDroneLat\\":30.5611823,\\"dbDroneAlt\\":320}"]}, {"title": "查询心跳巡检信息，命令反馈", "codes": ["600"], "appl": "600", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [], "note": "与设备心跳巡检，命令编号（600）报文一致", "examples": []}, {"title": "查询系统芯片温度，命令反馈", "codes": ["781"], "appl": "781", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "ARM芯片温度", "field": "fARMChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "FPGA芯片温度", "field": "fFPGAChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频1芯片温度", "field": "fRF1ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频2芯片温度", "field": "fRF2ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频3芯片温度", "field": "fRF3ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频4芯片温度", "field": "fRF4ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频5芯片温度", "field": "fRF5ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频6芯片温度", "field": "fRF6ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频7芯片温度", "field": "fRF7ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}, {"name": "射频8芯片温度", "field": "fRF8ChipTemp", "type": "float", "remark": "实际温度值，例如：50.5实际为50.5℃。"}], "note": "备注：1.例：\\nFF0252781{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"fARMChipTemp\\":50.5,\\"fFPGAChipTemp\\":50.5,\\"fRF1ChipTemp\\":50.5,\\"fRF2ChipTemp\\":50.5,\\"fRF3ChipTemp\\":50.5,\\"fRF4ChipTemp\\":50.5,\\"fRF5ChipTemp\\":50.5,\\"fRF6ChipTemp\\":50.5,\\"fRF7ChipTemp\\":50.5,\\"fRF8ChipTemp\\":50.5}", "examples": ["FF0252781{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"fARMChipTemp\\":50.5,\\"fFPGAChipTemp\\":50.5,\\"fRF1ChipTemp\\":50.5,\\"fRF2ChipTemp\\":50.5,\\"fRF3ChipTemp\\":50.5,\\"fRF4ChipTemp\\":50.5,\\"fRF5ChipTemp\\":50.5,\\"fRF6ChipTemp\\":50.5,\\"fRF7ChipTemp\\":50.5,\\"fRF8ChipTemp\\":50.5}"]}, {"title": "查询接收机状态，命令反馈", "codes": ["782"], "appl": "782", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "接收机A状态", "field": "GNSSRecvA", "type": "Array", "remark": "每个元素为单个接收机状态信息，\\n字段“iWorkSta”表示工作状态，字段“iFixPosSta”表示定位状态，字段“sSWVersion”表示软件版本号，字段“iHWType”表示硬件类型,字段“iCommSta”表示通信状态\\niWorkSta工作状态枚举值：\\n0:无法接收卫星信号\\n1:星历不足\\n2:星历正常\\niFixPosSta定位状态：\\n0:未定位\\n1:定位\\niHWType硬件类型枚举值：\\n0：未知\\n1:M8\\n2:F10\\n3:M10\\n4:UM980\\n5:TD\\n6:其他\\niCommSta通信状态枚举值：\\n0:通信异常\\n1:通信正常"}, {"name": "接收机B状态", "field": "GNSSRecvB", "type": "Array", "remark": "每个元素为单个接收机状态信息，\\n字段“iWorkSta”表示工作状态，字段“iFixPosSta”表示定位状态，字段“sSWVersion”表示软件版本号，字段“iHWType”表示硬件类型,字段“iCommSta”表示通信状态\\niWorkSta工作状态枚举值：\\n0:无法接收卫星信号\\n1:星历不足\\n2:星历正常\\niFixPosSta定位状态：\\n0:未定位\\n1:定位\\niHWType硬件类型枚举值：\\n0：未知\\n1:M8\\n2:F10\\n3:M10\\n4:UM980\\n5:TD\\n6:其他\\niCommSta通信状态枚举值：\\n0:通信异常\\n1:通信正常"}, {"name": "接收机C状态", "field": "GNSSRecvC", "type": "Array", "remark": "每个元素为单个接收机状态信息，\\n字段“iWorkSta”表示工作状态，字段“iFixPosSta”表示定位状态，字段“sSWVersion”表示软件版本号，字段“iHWType”表示硬件类型,字段“iCommSta”表示通信状态\\niWorkSta工作状态枚举值：\\n0:无法接收卫星信号\\n1:星历不足\\n2:星历正常\\niFixPosSta定位状态：\\n0:未定位\\n1:定位\\niHWType硬件类型枚举值：\\n0：未知\\n1:M8\\n2:F10\\n3:M10\\n4:UM980\\n5:TD\\n6:其他\\niCommSta通信状态枚举值：\\n0:通信异常\\n1:通信正常"}], "note": "备注：1.例：\\nFF0221782{\\"sDevNum\\":\\"4758352C1C75278A\\",\\"iState\\":1,\\"GNSSRecvA\\":[{\\"iWorkSta\\":3,\\"iFixPosSta\\":1,\\"sSWVersion\\":\\"R4.10Build11833\\",\\"iHWType\\":4}],\\"GNSSRecvB\\":[{\\"iWorkSta\\":3,\\"iFixPosSta\\":1,\\"sSWVersion\\":\\"T303-5-A,TIM-S1.34-M3\\",\\"iHWType\\":5}]}", "examples": ["FF0221782{\\"sDevNum\\":\\"4758352C1C75278A\\",\\"iState\\":1,\\"GNSSRecvA\\":[{\\"iWorkSta\\":3,\\"iFixPosSta\\":1,\\"sSWVersion\\":\\"R4.10Build11833\\",\\"iHWType\\":4}],\\"GNSSRecvB\\":[{\\"iWorkSta\\":3,\\"iFixPosSta\\":1,\\"sSWVersion\\":\\"T303-5-A,TIM-S1.34-M3\\",\\"iHWType\\":5}]}"]}, {"title": "查询系统硬件状态，命令反馈", "codes": ["783"], "appl": "783", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "ARM外设状态", "field": "iARMDevSta", "type": "int", "remark": "将此数值转成U32类型\\n每1bit代表信号外设是否正常：\\nBit为1表示异常，bit为0表示正常\\nBit0:串口\\nBit1:网口\\n…"}, {"name": "FPGA芯片状态", "field": "iFPGAChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频1芯片状态", "field": "iRF1ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频2芯片状态", "field": "iRF2ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频3芯片状态", "field": "iRF3ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频4芯片状态", "field": "iRF4ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频5芯片状态", "field": "iRF5ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频6芯片状态", "field": "iRF6ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频7芯片状态", "field": "iRF7ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "射频8芯片状态", "field": "iRF8ChipSta", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L1C/A频点发射通道状态", "field": "iChlStaL1", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B1I频点发射通道状态", "field": "iChlStaB1I", "type": "int", "remark": "0:正常1:异常"}, {"name": "GLO_G1频点发射通道状态", "field": "iChlStaG1", "type": "int", "remark": "0:正常1:异常"}, {"name": "GAL_E1频点发射通道状态", "field": "iChlStaE1", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L2频点发射通道状态", "field": "iChlStaL2", "type": "int", "remark": "0:正常1:异常"}, {"name": "GLO_G2频点发射通道状态", "field": "iChlStaG2", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L5频点发射通道状态", "field": "iChlStaL5", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B2I频点发射通道状态", "field": "iChlStaB2I", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B3I频点发射通道状态", "field": "iChlStaB3I", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B1C频点发射通道状态", "field": "iChlStaB1C", "type": "int", "remark": "0:正常1:异常"}, {"name": "GAL_E5A频点发射通道状态", "field": "iChlStaE5A", "type": "int", "remark": "0:正常1:异常"}, {"name": "GAL_E5B频点发射通道状态", "field": "iChlStaE5B", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B2a频点发射通道状态", "field": "iChlStaB2A", "type": "int", "remark": "0:正常1:异常"}, {"name": "BDS_B2B频点发射通道状态", "field": "iChlStaB2B", "type": "int", "remark": "0:正常1:异常"}, {"name": "GAL_E6频点发射通道状态", "field": "iChlStaE6", "type": "int", "remark": "0:正常1:异常"}, {"name": "GLO_G3频点发射通道状态", "field": "iChlStaG3", "type": "int", "remark": "0:正常1:异常"}, {"name": "NAVIC_L5频点发射通道状态", "field": "iChlStaNAVICL5", "type": "int", "remark": "0:正常1:异常"}, {"name": "QZSS_L1CA频点发射通道状态", "field": "iChlStaQZSSL1CA", "type": "int", "remark": "0:正常1:异常"}, {"name": "QZSS_L1C频点发射通道状态", "field": "iChlStaQZSSL1C", "type": "int", "remark": "0:正常1:异常"}, {"name": "QZSS_L2C频点发射通道状态", "field": "iChlStaQZSSL2C", "type": "int", "remark": "0:正常1:异常"}, {"name": "QZSS_L5频点发射通道状态", "field": "iChlStaQZSSL5", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L1C频点发射通道状态", "field": "iChlStaL1C", "type": "int", "remark": "0:正常1:异常"}, {"name": "NAVIC_S频点发射通道状态", "field": "iChlStaNAVICS", "type": "int", "remark": "0:正常1:异常"}, {"name": "NAVIC_L1频点发射通道状态", "field": "iChlStaNAVICL1", "type": "int", "remark": "0:正常1:异常"}, {"name": "GLO_L1OC频点发射通道状态", "field": "iChlStaGLOL1OC", "type": "int", "remark": "0:正常1:异常"}, {"name": "GLO_L2OC频点发射通道状态", "field": "iChlStaGLOL2OC", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L1P频点发射通道状态", "field": "iChlStaGPSL1P", "type": "int", "remark": "0:正常1:异常"}, {"name": "GPS_L2P频点发射通道状态", "field": "iChlStaGPSL2P", "type": "int", "remark": "0:正常1:异常"}], "note": "备注：1.例：\\nFF0391783{\\"sDevNum\\":\\"4758352C1C75278A\\",\\"iState\\":1,\\"iARMChipSta\\":0,\\"iFPGAChipSta\\":0,\\"iRF1ChipSta\\":0,\\"iRF2ChipSta\\":0,\\"iRF3ChipSta\\":0,\\"iRF4ChipSta\\":0,\\"iRF5ChipSta\\":0,\\"iRF6ChipSta\\":0,\\"iRF7ChipSta\\":0,\\"iRF8ChipSta\\":0,\\"iChlStaL1\\":0,\\"iChlStaB1I\\":0,\\"iChlStaG1\\":0,\\"iChlStaE1\\":0,\\"iChlStaL2\\":0,\\"iChlStaG2\\":0,\\"iChlStaL5\\":0,\\"iChlStaB3I\\":0,\\"iChlStaB1C\\":0,\\"iChlStaE5A\\":0,\\"iChlStaB2A\\":0,\\"iChlStaB2B\\":0,\\"iChlStaL1C\\":0}", "examples": ["FF0391783{\\"sDevNum\\":\\"4758352C1C75278A\\",\\"iState\\":1,\\"iARMChipSta\\":0,\\"iFPGAChipSta\\":0,\\"iRF1ChipSta\\":0,\\"iRF2ChipSta\\":0,\\"iRF3ChipSta\\":0,\\"iRF4ChipSta\\":0,\\"iRF5ChipSta\\":0,\\"iRF6ChipSta\\":0,\\"iRF7ChipSta\\":0,\\"iRF8ChipSta\\":0,\\"iChlStaL1\\":0,\\"iChlStaB1I\\":0,\\"iChlStaG1\\":0,\\"iChlStaE1\\":0,\\"iChlStaL2\\":0,\\"iChlStaG2\\":0,\\"iChlStaL5\\":0,\\"iChlStaB3I\\":0,\\"iChlStaB1C\\":0,\\"iChlStaE5A\\":0,\\"iChlStaB2A\\":0,\\"iChlStaB2B\\":0,\\"iChlStaL1C\\":0}"]}, {"title": "查询天线状态，命令反馈", "codes": ["784"], "appl": "784", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "天线状态", "field": "iGNSSANTSta", "type": "int", "remark": "0x0:天线正常\\n0x1:天线开路\\n0x2:天线短路"}], "note": "备注：1.例：\\nFF0057784{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iGNSSANTSta\\":0}", "examples": ["FF0057784{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iGNSSANTSta\\":0}"]}, {"title": "查询垂直运动参数，命令反馈", "codes": ["785"], "appl": "785", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "垂直运动速度", "field": "fVertSpeed", "type": "float", "remark": "单位：m/s"}, {"name": "垂直运动方向", "field": "iVertDir", "type": "int", "remark": "方向0：向上，1：向下"}], "note": "备注：1.例：\\nFF0072785{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"fVertSpeed\\":50.0,\\"iVertDir\\":1}", "examples": ["FF0072785{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"fVertSpeed\\":50.0,\\"iVertDir\\":1}"]}, {"title": "查询接收卫星星座信息，命令反馈", "codes": ["788"], "appl": "788", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "GPS_L1卫星星座信息", "field": "aSatInfoL1", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B1I卫星星座信息", "field": "aSatInfoB1I", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GLO_G1卫星星座信息", "field": "aSatInfoG1", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GAL_E1卫星星座信息", "field": "aSatInfoE1", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GPS_L2卫星星座信息", "field": "aSatInfoL2", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GLO_G2卫星星座信息", "field": "aSatInfoG2", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GPS_L5卫星星座信息", "field": "aSatInfoL5", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B2I卫星星座信息", "field": "aSatInfoB2I", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B3I卫星星座信息", "field": "aSatInfoB3I", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B1C卫星星座信息", "field": "aSatInfoB1C", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GAL_E5A卫星星座信息", "field": "aSatInfoE5A", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GAL_E5B卫星星座信息", "field": "aSatInfoE5B", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B2A卫星星座信息", "field": "aSatInfoB2A", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "BDS_B2B卫星星座信息", "field": "aSatInfoB2B", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GAL_E6卫星星座信息", "field": "aSatInfoE6", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GLO_G3卫星星座信息", "field": "aSatInfoG3", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "NAVIC_L5卫星星座信息", "field": "aSatInfoNAVICL5", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "QZSS_L1CA卫星星座信息", "field": "aSatInfoQZSSL1CA", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "QZSS_L1C卫星星座信息", "field": "aSatInfoQZSSL1C", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "QZSS_L2C卫星星座信息", "field": "aSatInfoQZSSL2C", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "QZSS_L5卫星星座信息", "field": "aSatInfoQZSSL5", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GPS_L1C卫星星座信息", "field": "aSatInfoL1C", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "NAVIC_S卫星星座信息", "field": "aSatInfoNAVICS", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "NAVIC_L1卫星星座信息", "field": "aSatInfoNAVICL1", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GLO_L1OC卫星星座信息", "field": "aSatInfoGLOL1OC", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GLO_L2OC卫星星座信息", "field": "aSatInfoGLOL2OC", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GPS_L1P卫星星座信息", "field": "aSatInfoGPSL1P", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}, {"name": "GPS_L2P卫星星座信息", "field": "aSatInfoGPSL2P", "type": "Array", "remark": "单个卫星星座信息包含以下信息：\\n字段“prn”表示卫星PRN号，字段“cn0”表示卫星的CN0值，字段“el”表示卫星仰角，字段“az”表示方位角"}], "note": "备注：1.例：\\nFF1123788{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"aSatInfoL1\\":[{\\"prn\\":4,\\"cn0\\":43,\\"el\\":51,\\"az\\":201},{\\"prn\\":7,\\"cn0\\":41,\\"el\\":29,\\"az\\":315},{\\"prn\\":8,\\"cn0\\":48,\\"el\\":77,\\"az\\":170},{\\"prn\\":9,\\"cn0\\":45,\\"el\\":52,\\"az\\":270},{\\"prn\\":16,\\"cn0\\":40,\\"el\\":35,\\"az\\":46},{\\"prn\\":26,\\"cn0\\":32,\\"el\\":8,\\"az\\":69},{\\"prn\\":27,\\"cn0\\":46,\\"el\\":61,\\"az\\":57}],\\"aSatInfoB1I\\":[{\\"prn\\":1,\\"cn0\\":39,\\"el\\":33,\\"az\\":122},{\\"prn\\":2,\\"cn0\\":38,\\"el\\":47,\\"az\\":215},{\\"prn\\":3,\\"cn0\\":41,\\"el\\":52,\\"az\\":168},{\\"prn\\":4,\\"cn0\\":33,\\"el\\":19,\\"az\\":112},{\\"prn\\":5,\\"cn0\\":34,\\"el\\":30,\\"az\\":244},{\\"prn\\":6,\\"cn0\\":43,\\"el\\":70,\\"az\\":52},{\\"prn\\":7,\\"cn0\\":42,\\"el\\":69,\\"az\\":191},{\\"prn\\":9,\\"cn0\\":43,\\"el\\":67,\\"az\\":360},{\\"prn\\":10,\\"cn0\\":39,\\"el\\":55,\\"az\\":206},{\\"prn\\":16,\\"cn0\\":45,\\"el\\":67,\\"az\\":62},{\\"prn\\":19,\\"cn0\\":34,\\"el\\":15,\\"az\\":198},{\\"prn\\":21,\\"cn0\\":39,\\"el\\":16,\\"az\\":305},{\\"prn\\":22,\\"cn0\\":42,\\"el\\":31,\\"az\\":251},{\\"prn\\":27,\\"cn0\\":39,\\"el\\":18,\\"az\\":47},{\\"prn\\":29,\\"cn0\\":42,\\"el\\":33,\\"az\\":172},{\\"prn\\":30,\\"cn0\\":45,\\"el\\":50,\\"az\\":103},{\\"prn\\":36,\\"cn0\\":46,\\"el\\":61,\\"az\\":4},{\\"prn\\":39,\\"cn0\\":45,\\"el\\":61,\\"az\\":86},{\\"prn\\":40,\\"cn0\\":45,\\"el\\":71,\\"az\\":165},{\\"prn\\":45,\\"cn0\\":41,\\"el\\":30,\\"az\\":301},{\\"prn\\":59,\\"cn0\\":42,\\"el\\":36,\\"az\\":127},{\\"prn\\":60,\\"cn0\\":43,\\"el\\":44,\\"az\\":220}]}", "examples": ["FF1123788{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"aSatInfoL1\\":[{\\"prn\\":4,\\"cn0\\":43,\\"el\\":51,\\"az\\":201},{\\"prn\\":7,\\"cn0\\":41,\\"el\\":29,\\"az\\":315},{\\"prn\\":8,\\"cn0\\":48,\\"el\\":77,\\"az\\":170},{\\"prn\\":9,\\"cn0\\":45,\\"el\\":52,\\"az\\":270},{\\"prn\\":16,\\"cn0\\":40,\\"el\\":35,\\"az\\":46},{\\"prn\\":26,\\"cn0\\":32,\\"el\\":8,\\"az\\":69},{\\"prn\\":27,\\"cn0\\":46,\\"el\\":61,\\"az\\":57}],\\"aSatInfoB1I\\":[{\\"prn\\":1,\\"cn0\\":39,\\"el\\":33,\\"az\\":122},{\\"prn\\":2,\\"cn0\\":38,\\"el\\":47,\\"az\\":215},{\\"prn\\":3,\\"cn0\\":41,\\"el\\":52,\\"az\\":168},{\\"prn\\":4,\\"cn0\\":33,\\"el\\":19,\\"az\\":112},{\\"prn\\":5,\\"cn0\\":34,\\"el\\":30,\\"az\\":244},{\\"prn\\":6,\\"cn0\\":43,\\"el\\":70,\\"az\\":52},{\\"prn\\":7,\\"cn0\\":42,\\"el\\":69,\\"az\\":191},{\\"prn\\":9,\\"cn0\\":43,\\"el\\":67,\\"az\\":360},{\\"prn\\":10,\\"cn0\\":39,\\"el\\":55,\\"az\\":206},{\\"prn\\":16,\\"cn0\\":45,\\"el\\":67,\\"az\\":62},{\\"prn\\":19,\\"cn0\\":34,\\"el\\":15,\\"az\\":198},{\\"prn\\":21,\\"cn0\\":39,\\"el\\":16,\\"az\\":305},{\\"prn\\":22,\\"cn0\\":42,\\"el\\":31,\\"az\\":251},{\\"prn\\":27,\\"cn0\\":39,\\"el\\":18,\\"az\\":47},{\\"prn\\":29,\\"cn0\\":42,\\"el\\":33,\\"az\\":172},{\\"prn\\":30,\\"cn0\\":45,\\"el\\":50,\\"az\\":103},{\\"prn\\":36,\\"cn0\\":46,\\"el\\":61,\\"az\\":4},{\\"prn\\":39,\\"cn0\\":45,\\"el\\":61,\\"az\\":86},{\\"prn\\":40,\\"cn0\\":45,\\"el\\":71,\\"az\\":165},{\\"prn\\":45,\\"cn0\\":41,\\"el\\":30,\\"az\\":301},{\\"prn\\":59,\\"cn0\\":42,\\"el\\":36,\\"az\\":127},{\\"prn\\":60,\\"cn0\\":43,\\"el\\":44,\\"az\\":220}]}"]}, {"title": "查询频点信息，命令反馈", "codes": ["789"], "appl": "789", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "GPS-L2C频点信息", "field": "aFreqInfoL2", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GLO-G2频点信息", "field": "aFreqInfoG2", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GPS-L5频点信息", "field": "aFreqInfoL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B2I频点信息", "field": "aFreqInfoB2I", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B3I频点信息", "field": "aFreqInfoB3I", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B1C频点信息", "field": "aFreqInfoB1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GAL-E5A频点信息", "field": "aFreqInfoE5A", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GAL-E5B频点信息", "field": "aFreqInfoE5B", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B2A频点信息", "field": "aFreqInfoB2A", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "BDS-B2B频点信息", "field": "aFreqInfoB2B", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GAL-E6频点信息", "field": "aFreqInfoE6", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GLO-G3频点信息", "field": "aFreqInfoG3", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "NAVIC-L5频点信息", "field": "aFreqInfoNAVICL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "QZSS-L1CA频点信息", "field": "aFreqInfoQZSSL1CA", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "QZSS-L1C频点信息", "field": "aFreqInfoQZSSL1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "QZSS-L2C频点信息", "field": "aFreqInfoQZSSL2C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "QZSS-L5频点信息", "field": "aFreqInfoQZSSL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GPS-L1C频点信息", "field": "aFreqInfoL1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "NAVIC-S频点信息", "field": "aFreqInfoNAVICS", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "NAVIC-L1频点信息", "field": "aFreqInfoNAVICL1", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GLO-L1OC频点信息", "field": "aFreqInfoGLOL1OC", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GLO-L2OC频点信息", "field": "aFreqInfoGLOL2OC", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GPS-L1P频点信息", "field": "aFreqInfoGPSL1P", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}, {"name": "GPS-L2P频点信息", "field": "aFreqInfoGPSL2P", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“sWorkSta”表示频点工作状态字， \\n字段“iSatNum”表示频点转发卫星数，\\n字段“aPRN”表示频点转发卫星PRN号，\\n字段“iSwitch”表示频点发射开关，\\n字段“fAtten”表示频点功率衰减值，\\n字段“fDelay”表示通道时延\\n注：sWorkSta字段值含义解释：\\n格式为B7B6B5B4B3B2B1B0，共计8位，对于每一位：0表示正常，1表示异常\\nB0:时钟状态\\nB1:保留\\nB2:星历有效状态（当星历有效卫星数大于4颗）\\nB3:射频模块工作状态\\nB4:GNSS发射开关\\nB5:发射通道工作状态\\nB6:FPGA工作状态\\nB7:保留"}], "note": "备注：1.例：\\nFF0155789{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iFreqInfoL2\\":[{\\"sWorkSta\\":\\"00100010\\",\\"iSatNum\\":6,\\"aPRN\\":[3,5,7,9,11,12],\\"iSwitch\\":1,\\"fAtten\\":2.5,\\"fDelay\\":15.3}]}", "examples": ["FF0155789{\\"sDevNum\\":\\"4758352C166E4E5F\\",\\"iState\\":1,\\"iFreqInfoL2\\":[{\\"sWorkSta\\":\\"00100010\\",\\"iSatNum\\":6,\\"aPRN\\":[3,5,7,9,11,12],\\"iSwitch\\":1,\\"fAtten\\":2.5,\\"fDelay\\":15.3}]}"]}, {"title": "查询系统支持频点信息，命令反馈", "codes": ["790"], "appl": "790", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "系统支持操作模式", "field": "iSupportOptMode", "type": "int", "remark": "Bit0:参数操作模式 0:不支持 1:支持\\nBit1:图形操作模式 0:不支持 1:支持\\nBit2-31,保留"}, {"name": "支持频点信息", "field": "aSupportFreqInfo", "type": "Array", "remark": "每个字段为支持的频点信息，\\n\\"L1\\",代表GPS_L1CA\\n\\"B1I\\",代表BDS_B1I\\n\\"G1\\",代表GLO_G1\\n\\"E1\\",代表GAL_E1\\n\\"L2\\",代表GPS_L2\\n\\"G2\\",代表GLO_G2\\n\\"L5\\",代表GPS_L5\\n\\"B2I\\",代表BDS_B2I\\n\\"B3I\\",代表BDS_B3I\\n\\"B1C\\",代表BDS_B1C\\n\\"E5A\\",代表GAL_E5A\\n\\"E5B\\",代表GAL_E5B\\n\\"B2A\\",代表BDS_B2A\\n\\"B2B\\",代表BDS_B2B\\n\\"E6\\",代表GAL_E6\\n\\"G3\\",代表GLO_G3\\n\\"NAVICL5\\",代表NAVIC_L5\\n\\"QZSSL1CA\\",代表QZSS_L1CA\\n\\"QZSSL1C\\",代表QZSS_L1C\\n\\"QZSSL2C\\",代表QZSS_L2C\\n\\"QZSSL5\\",代表QZSS_L5\\n\\"L1C\\",代表GPS_L1C\\n\\"NAVICS\\",代表NAVIC_S\\n\\"NAVICL1\\",代表NAVIC_L1\\n\\"GLOL1OC\\",代表GLO_L1OC\\n\\"GLOL2OC\\",代表GLO_L2OC\\n\\"GPSL1P\\",代表GPS_L1P\\n\\"GPSL2P\\",代表GPS_L2P"}], "note": "备注：1.例：\\nFF0221789{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"iSupportOptMode\\":1,\\"aSupportFreqInfo\\":[\\"L1\\",\\"B1I\\",\\"G1\\",\\"E1\\",\\"L2\\",\\"G2\\",\\"L5\\",\\"B2I\\",\\"B3I\\",\\"B1C\\",\\"E5A\\",\\"E5B\\",\\"B2A\\",\\"B2B\\",\\"E6\\",\\"NAVICL5\\",\\"QZSSL1CA\\",\\"QZSSL1C\\",\\"QZSSL2C\\",\\"QZSSL5\\",\\"L1C\\"]}", "examples": ["FF0221789{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"iSupportOptMode\\":1,\\"aSupportFreqInfo\\":[\\"L1\\",\\"B1I\\",\\"G1\\",\\"E1\\",\\"L2\\",\\"G2\\",\\"L5\\",\\"B2I\\",\\"B3I\\",\\"B1C\\",\\"E5A\\",\\"E5B\\",\\"B2A\\",\\"B2B\\",\\"E6\\",\\"NAVICL5\\",\\"QZSSL1CA\\",\\"QZSSL1C\\",\\"QZSSL2C\\",\\"QZSSL5\\",\\"L1C\\"]}"]}, {"title": "查询射频输出频点信息，命令反馈", "codes": ["791"], "appl": "791", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "射频ID", "field": "iRFId", "type": "int", "remark": "1:射频1\\n2:射频2\\n3:射频3\\n4:射频4\\n5:射频5\\n6:射频6\\n7:射频7\\n8:射频8"}, {"name": "射频输出频点信息", "field": "aRFFreqInfo", "type": "Array", "remark": "每个字段为支持的频点信息，\\n\\"L1\\",代表GPS_L1CA\\n\\"B1I\\",代表BDS_B1I\\n\\"G1\\",代表GLO_G1\\n\\"E1\\",代表GAL_E1\\n\\"L2\\",代表GPS_L2\\n\\"G2\\",代表GLO_G2\\n\\"L5\\",代表GPS_L5\\n\\"B2I\\",代表BDS_B2I\\n\\"B3I\\",代表BDS_B3I\\n\\"B1C\\",代表BDS_B1C\\n\\"E5A\\",代表GAL_E5A\\n\\"E5B\\",代表GAL_E5B\\n\\"B2A\\",代表BDS_B2A\\n\\"B2B\\",代表BDS_B2B\\n\\"E6\\",代表GAL_E6\\n\\"G3\\",代表GLO_G3\\n\\"NAVICL5\\",代表NAVIC_L5\\n\\"QZSSL1CA\\",代表QZSS_L1CA\\n\\"QZSSL1C\\",代表QZSS_L1C\\n\\"QZSSL2C\\",代表QZSS_L2C\\n\\"QZSSL5\\",代表QZSS_L5\\n\\"L1C\\",代表GPS_L1C\\n\\"NAVICS\\",代表NAVIC_S\\n\\"NAVICL1\\",代表NAVIC_L1\\n\\"GLOL1OC\\",代表GLO_L1OC\\n\\"GLOL2OC\\",代表GLO_L2OC\\n\\"GPSL1P\\",代表GPS_L1P\\n\\"GPSL2P\\",代表GPS_L2P"}], "note": "备注：1.例：\\nFF0083791{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"iRFId\\":1,\\"aRFFreqInfo\\":[\\"L1\\",\\"B1I\\",\\"E1\\"]}", "examples": ["FF0083791{\\"sDevNum\\":\\"4758352C182C8C08\\",\\"iState\\":1,\\"iRFId\\":1,\\"aRFFreqInfo\\":[\\"L1\\",\\"B1I\\",\\"E1\\"]}"]}, {"title": "查询实时星历与推算星历频点信息，命令反馈", "codes": ["792"], "appl": "792", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "星历类型", "field": "iEphType", "type": "int", "remark": "1:实时星历\\n2:推算星历"}, {"name": "GPS-L1CA频点信息", "field": "aEphInfoL1", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B1I频点信息", "field": "aEphInfoB1I", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GLO-G1频点信息", "field": "aEphInfoG1", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GAL-E1频点信息", "field": "aEphInfoE1", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GPS-L2C频点信息", "field": "aEphInfoL2", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GLO-G2频点信息", "field": "aEphInfoG2", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GPS-L5频点信息", "field": "aEphInfoL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B2I频点信息", "field": "aEphInfoB2I", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B3I频点信息", "field": "aEphInfoB3I", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B1C频点信息", "field": "aEphInfoB1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GAL-E5A频点信息", "field": "aEphInfoE5A", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GAL-E5B频点信息", "field": "aEphInfoE5B", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B2A频点信息", "field": "aEphInfoB2A", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "BDS-B2B频点信息", "field": "aEphInfoB2B", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GAL-E6频点信息", "field": "aEphInfoE6", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GLO-G3频点信息", "field": "aEphInfoG3", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "NAVIC-L5频点信息", "field": "aEphInfoNAVICL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "QZSS-L1CA频点信息", "field": "aEphInfoQZSSL1CA", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "QZSS-L1C频点信息", "field": "aEphInfoQZSSL1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "QZSS-L2C频点信息", "field": "aEphInfoQZSSL2C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "QZSS-L5频点信息", "field": "aEphInfoQZSSL5", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GPS-L1C频点信息", "field": "aEphInfoL1C", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "NAVIC-S频点信息", "field": "aEphInfoNAVICS", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "NAVIC-L1频点信息", "field": "aEphInfoNAVICL1", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GLO-L1OC频点信息", "field": "aEphInfoGLOL1OC", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GLO-L2OC频点信息", "field": "aEphInfoGLOL2OC", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GPS-L1P频点信息", "field": "aEphInfoGPSL1P", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}, {"name": "GPS-L2P频点信息", "field": "aEphInfoGPSL2P", "type": "Array", "remark": "每个元素为单个频点信息，\\n字段“aPRN”表示频点卫星PRN号，"}], "note": "备注：1.例：\\nFF1152792{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iEphType\\":1,\\"aEphInfoL1\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoB1I\\":[{\\"aPRN\\":[7,9,3,21,6,10,2,14,39,34,1,22,42,4]}],\\"aEphInfoG1\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoE1\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoL2\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoG2\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoL5\\":[{\\"aPRN\\":[23,18,24,10,32,27,28]}],\\"aEphInfoB2I\\":[{\\"aPRN\\":[7,9,3,6,10,2,14,1]}],\\"aEphInfoB3I\\":[{\\"aPRN\\":[7,9,3,21,6,10,2,14,39,34,1,22,42,4]}],\\"aEphInfoB1C\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoE5A\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoE5B\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoB2A\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoB2B\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoE6\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoG3\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoNAVICL5\\":[{\\"aPRN\\":[]}],\\"aEphInfoQZSSL1CA\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL1C\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL2C\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL5\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoL1C\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoNAVICS\\":[{\\"aPRN\\":[]}],\\"aEphInfoNAVICL1\\":[{\\"aPRN\\":[]}]}", "examples": ["FF1152792{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iEphType\\":1,\\"aEphInfoL1\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoB1I\\":[{\\"aPRN\\":[7,9,3,21,6,10,2,14,39,34,1,22,42,4]}],\\"aEphInfoG1\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoE1\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoL2\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoG2\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoL5\\":[{\\"aPRN\\":[23,18,24,10,32,27,28]}],\\"aEphInfoB2I\\":[{\\"aPRN\\":[7,9,3,6,10,2,14,1]}],\\"aEphInfoB3I\\":[{\\"aPRN\\":[7,9,3,21,6,10,2,14,39,34,1,22,42,4]}],\\"aEphInfoB1C\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoE5A\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoE5B\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoB2A\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoB2B\\":[{\\"aPRN\\":[7,21,6,14,39,34,22,42,31,36,38]}],\\"aEphInfoE6\\":[{\\"aPRN\\":[11,6,9,4,10,36,28,12]}],\\"aEphInfoG3\\":[{\\"aPRN\\":[18,19,3,4,13,5,14]}],\\"aEphInfoNAVICL5\\":[{\\"aPRN\\":[]}],\\"aEphInfoQZSSL1CA\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL1C\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL2C\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoQZSSL5\\":[{\\"aPRN\\":[7,3]}],\\"aEphInfoL1C\\":[{\\"aPRN\\":[23,18,24,10,32,15,27,28]}],\\"aEphInfoNAVICS\\":[{\\"aPRN\\":[]}],\\"aEphInfoNAVICL1\\":[{\\"aPRN\\":[]}]}"]}, {"title": "查询运行模式，命令反馈", "codes": ["793"], "appl": "793", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "运动模式开关", "field": "iSportModeSwSta", "type": "int", "remark": "0：关闭，1：打开"}, {"name": "直线运动模式角度", "field": "fHeadMoveAngle", "type": "float", "remark": "0~360度"}, {"name": "圆周运动模式方向", "field": "iCircleMoveDir", "type": "int", "remark": "0表示顺时针，1表示逆时针"}], "note": "备注：1.例：直线运动模式，角度90度\\nFF0081793{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iSportModeSwSta\\":1,\\"fHeadMoveAngle\\":90}\\n2.运动模式关闭\\nFF0061793{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iSportModeSwSta\\":0}\\n注：fHeadMoveAngle和iCircleMoveDir两个字段互斥,并根据当前实际运动模式回传对应字段的数据。如示例，直线运动模式，角度90度就只有fHeadMoveAngle字段。若iSportModeSwSta字段为0，则后面两个字段都没有", "examples": ["FF0081793{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iSportModeSwSta\\":1,\\"fHeadMoveAngle\\":90}", "FF0061793{\\"sDevNum\\":\\"4758352C18CE00D6\\",\\"iState\\":1,\\"iSportModeSwSta\\":0}"]}, {"title": "查询电子围栏状态信息，命令反馈", "codes": ["794"], "appl": "794", "cat": "qfeedback", "catlabel": "查询反馈", "dir": "设备 → 上位机", "fields": [{"name": "设备编号", "field": "sDevNum", "type": "string", "remark": "由16个字符组成"}, {"name": "命令反馈", "field": "iState", "type": "int", "remark": "0~失败；1~成功；2~不支持"}, {"name": "电子围栏功能开关状态", "field": "iGeofenceSwSta", "type": "int", "remark": "0：关闭，1：打开"}, {"name": "电子围栏发射禁用状态", "field": "iGeofenceTxSta", "type": "int", "remark": "0：未禁用，1：禁用"}], "note": "备注：1.例：电子围栏功能打开，Tx发射禁用开启 \\nFF0079794{\\"sDevNum\\":\\"4758352C3FC98DBB\\",\\"iState\\":1,\\"iGeofenceSwSta\\":1,\\"iGeofenceTxSta\\":1}", "examples": ["FF0079794{\\"sDevNum\\":\\"4758352C3FC98DBB\\",\\"iState\\":1,\\"iGeofenceSwSta\\":1,\\"iGeofenceTxSta\\":1}"]}];
var FREQ=["GPS-L1", "BDS-B1I", "GLO-G1", "GAL-E1", "GPS-L2", "GLO-G2", "GPS-L5", "BDS-B2I", "BDS-B3I", "BDS-B1C", "GAL-E5A", "GAL-E5B", "BDS-B2A", "BDS-B2B", "GAL-E6", "GLO-G3", "NAVIC-L5", "QZSS-L1CA", "QZSS-L1C", "QZSS-L2C", "QZSS-L5", "GPS-L1C", "NAVIC-S", "NAVIC-L1", "GLO-L1OC", "GLO-L2OC", "GPS-L1P", "GPS-L2P"];
var CORE=[17,0,1,23,2,3,4,38,18];
var CORE_META={
 17:{scope:'通用',use:'告诉设备把心跳与反馈发到哪个 IP / 端口；先发它，再等 600。'},
 0:{scope:'通用',use:'设备默认每 1 s 上报；先看就绪、频点与定位，其余字段按需解析，缺失不报错。',key:'关键字段：iSysSta=2 就绪 · iOcxoSta=3 锁定 · iProtocol=4 为 B4 · iDevType / iFreqSwitchSta 为频点位图 · dbFixLon/Lat/Alt 当前定位 · sWorkStaXXX 的 B2=0 星历有效'},
 1:{scope:'通用',use:'设置诱骗位置（经纬高）；设备移动后重新同步。'},
 23:{scope:'便携式 / 信号源（默认关闭）',use:'先选模式，再开发射；航向诱导与诱骗模式不可同时生效。625 默认关闭：702 设 [file_cfg_sw = 1] 打开，打开后配置走 lure_file.txt。'},
 2:{scope:'信号源',use:'602 发哪个模式由 iWorkMode 定：1 发射诱骗信号 / 2 发射干扰 / 3 发射单载波，选好再开对应频点开关（全频点 iSwitch 与单频点开关二选一）。确认当前功能：看 600 心跳 iEmitMode 当前值，或 736 查询诱骗控制参数（反馈 786）。',key:'关键字段：iWorkMode 1 诱骗 / 2 干扰 / 3 单载波；只发设备支持频点的开关字段。'},
 3:{scope:'信号源',use:'功率衰减。只发设备支持频点的字段，范围 0~89 dB。',key:'字段规律：fAtten + 频点名，如 fAttenL1、fAttenB1I。'},
 4:{scope:'信号源',use:'通道时延。只发设备支持频点的字段，单位 ns。',key:'字段规律：fDelay + 频点名，如 fDelayL1。精准诱骗时延 (ns) = 距离 (m) × (-3.3)。'},
 38:{scope:'通用',use:'设置与控制命令的统一反馈：编号 = 下发编号 + 50（如 601 → 651、625 → 675），看 iState；各设置命令卡片已标出对应编号与反馈示例。'},
 18:{scope:'通用',use:'清空接收端 IP / 端口，结束时按需发送。'}
};
var GROUPS=[
 ['常用状态查询','控制状态、频点与电子围栏。界面需要状态时再接，不必一开始全解析。',[41,61,53,73,58,78]],
 ['运动、轨迹与模式','速度、加速度、圆周、轨迹与运动模式。',[8,9,10,21,12,31,32,37,51,71,57,77]],
 ['星历、时间与授时','星历加注、系统时间与整点授时。',[6,7,24,11,13,56,76]],
 ['定点诱捕','628 开启、629 更新无人机位置、630 退出。',[27,28,29]],
 ['设备、网络与系统配置','重启、网络、超时保护、配置文件与升级等。',[5,14,15,16,19,20,26,30,33,34,35,36,22,25,42,62]],
 ['其余查询与反馈','版本、网络、星座、温度、硬件、天线等查询及对应反馈。',[39,59,40,60,43,63,44,66,45,64,46,65,47,67,48,68,49,69,50,70,52,72,54,74,55,75]]
];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* note text with the example frames taken out: what is left decides
   whether the note box carries anything beyond the example itself */
function noteResidual(note,examples){
 var t=note||'';
 examples.forEach(function(e){t=t.split(e).join('');});
 t=t.replace(/备注[:：]?|示例[:：]?|例[:：]?|eg[:：]?/gi,'');
 t=t.replace(/\\(\\d+\\)/g,'').replace(/^\\s*\\d+[.、]\\s*/gm,'');
 return t.replace(/[\\s;；:：]/g,'');
}
function cmdId(c,idx){return 'cmd-'+c.codes[0].replace('+','plus')+'-'+idx;}
function searchText(c,idx){
 var fb=(typeof idx==='number')?feedbackInfo(idx):null;
 return (c.codes.join(' ')+' '+c.title+' '+c.appl+' '+(fb?'反馈 '+fb.codes.join(' ')+' ':'')+(realEphemeris(idx)?'示例为真实星历数据 ':'')+c.fields.map(function(f){return f.name+' '+f.field;}).join(' ')).toLowerCase();
}
/* long remarks (bit tables / enums) render as compact chips, not vertical lists */
function cleanRemarkValue(v){
 var t=String(v||'').trim().replace(/[；;]+$/,'').replace(/^表示/,'');
 var m=t.match(/^(GPS|BDS|GLO|GAL|QZSS|NAVIC)\\s+(\\S.*)$/);
 return m?(m[1]+'-'+m[2]):t;
}
function remarkItem(line){
 var m=line.match(/^(Bit\\s*\\d+(?:-\\d+)?|B\\d+)\\s*[:：,，]\\s*(.+)$/i);
 if(m)return {key:m[1].replace(/\\s+/g,''),value:cleanRemarkValue(m[2])};
 m=line.match(/^"([^"]+)"\\s*[,，]\\s*代表\\s*(.+)$/);
 if(m)return {key:m[1],value:cleanRemarkValue(m[2])};
 m=line.match(/^"([^"]+)"\\s*[:：]\\s*"?([^"]*)"?$/);
 if(m)return {key:m[1],value:cleanRemarkValue(m[2])};
 m=line.match(/^(?:\\((\\d+)\\)\\s*)?"(\\[.*\\][+\\-=]?)"\\s*(?:备注[:：]\\s*)?(.*)$/);
 if(m)return {num:m[1]?'('+m[1]+')':'',key:m[2],value:cleanRemarkValue(m[3])};
 m=line.match(/^(\\d+|0x[0-9a-fA-F]+)\\s*(?:[:：]|---|~(?!\\d)|表示)\\s*(.+)$/);
 if(m)return {key:m[1],value:cleanRemarkValue(m[2])};
 return null;
}
function parseRemark(remark){
 var lines=[];
 String(remark||'').split('\\n').forEach(function(raw){
  var line=raw.trim();if(!line)return;
  var parts=line.split(/[；;]/).map(function(p){return p.trim();}).filter(function(p){return !!p;});
  if(parts.length>1&&parts.every(function(p){return !!remarkItem(p);}))lines=lines.concat(parts);
  else lines.push(line);
 });
 var plain=lines.length>=3&&lines.every(function(l){return /^[A-Za-z][A-Za-z0-9_-]*$/.test(l);});
 var segments=[],totalItems=0;
 lines.forEach(function(line){
  var item=plain?{key:'',value:line}:remarkItem(line);
  var type=item?'items':'text';
  if(item)totalItems++;
  var last=segments[segments.length-1];
  if(last&&last.type===type){if(item)last.items.push(item);else last.lines.push(line);}
  else segments.push(item?{type:type,items:[item]}:{type:type,lines:[line]});
 });
 return {segments:segments,totalItems:totalItems};
}
function joinRemarkText(lines){
 var out='';
 lines.forEach(function(line){
  if(!out)out=line;
  else if(/[，,、；;：:]$/.test(out))out+=line;
  else out+='；'+line;
 });
 return out;
}
var RANGE_KEY_LABELS={chn_delay:'通道时延配置',power_atten:'衰减功率配置',out_dist:'递推距离配置'};
function remarkChip(item){
 var rm=String(item.key||'').match(/^\\[(chn_delay|power_atten|out_dist)\\[n\\] = val\\]$/);
 var rlabel=rm?RANGE_KEY_LABELS[rm[1]]:'';
 return '<span class="remark-chip'+(item.value?' has-value':'')+'">'
  +(item.num?'<span class="remark-num">'+esc(item.num)+'</span>':'')
  +(rlabel?'<span class="remark-label">'+esc(rlabel)+'</span>':'')
  +(item.key?'<b>'+esc(item.key)+'</b>':'')
  +(item.value?'<span>'+esc(item.value)+'</span>':'')+'</span>';
}
function remarkItemsHtml(items,extra){
 var systems=['GPS','BDS','GLO','GAL','QZSS','NAVIC'];
 function sysOf(v){
  var m=String(v||'').match(/^(GPS|BDS|GLO|GAL|QZSS|NAVIC)(?:[-_ ]|$)/);
  return m?m[1]:'';
 }
 var matched=0,seen={};
 items.forEach(function(it){var s=sysOf(it.value);if(s){matched++;seen[s]=true;}});
 if(items.length>=12&&matched>=Math.ceil(items.length*0.8)&&Object.keys(seen).length>=3){
  var h='<div class="remark-groups'+(extra?' remark-extra':'')+'">';
  systems.concat(['']).forEach(function(sys){
   var group=items.filter(function(it){return sysOf(it.value)===sys;});
   if(!group.length)return;
   h+='<div class="remark-group"><span class="remark-group-label">'+esc(sys||'其他')+'</span>'
    +'<div class="remark-items">'+group.map(remarkChip).join('')+'</div></div>';
  });
  return h+'</div>';
 }
 var numbered=items.some(function(it){return !!it.num;});
 return '<div class="remark-items'+(numbered?' numbered':(items.length>6?' grid':''))+(extra?' remark-extra':'')+'">'
  +items.map(remarkChip).join('')+'</div>';
}
function remarkSegmentHtml(seg,extra){
 if(seg.type==='items')return remarkItemsHtml(seg.items,extra);
 return '<div class="remark-text'+(extra?' remark-extra':'')+'">'+esc(joinRemarkText(seg.lines))+'</div>';
}
function fieldsTable(c){
 if(!c.fields.length)return ''; /* 摘要已写无字段、发送空 JSON 体 {}，表内不重复 */
 var h='<table class="responsive"><thead><tr><th style="width:22%">字段名称</th><th style="width:22%">字段</th><th style="width:12%">类型</th><th>备注</th></tr></thead><tbody>';
 c.fields.forEach(function(f){
  var parsed=parseRemark(f.remark),mainHtml='',wideHtml='';
  if(f.remark&&parsed.totalItems>6){
   var segs=parsed.segments.slice();
   var firstText=(segs[0]&&segs[0].type==='text')?joinRemarkText(segs[0].lines):'';
   if(firstText&&firstText.length<=70){
    mainHtml='<div class="remark-text">'+esc(firstText)+'</div>';
    segs=segs.slice(1);
   }else{
    mainHtml='<span class="remark-text" style="color:var(--muted)">长备注，见下方小块</span>';
   }
   var seenItems=false;
   var body=segs.map(function(seg){
    var extra=seenItems;
    if(seg.type==='items')seenItems=true;
    return remarkSegmentHtml(seg,extra);
   }).join('');
   var label='展开全部备注（共 '+parsed.totalItems+' 项）';
   wideHtml='<div class="remark-long">'+body
    +'<button type="button" class="remark-toggle" aria-expanded="false" data-expand-label="'+esc(label)+'">'+esc(label)+'</button></div>';
  }else if(f.remark){
   mainHtml=parsed.segments.map(function(seg){return remarkSegmentHtml(seg,false);}).join('');
  }
  var rowSearch=esc((f.name+' '+f.field+' '+f.type).toLowerCase());
  h+='<tr data-search-row="'+rowSearch+'"><td data-label="名称">'+esc(f.name)+'</td><td data-label="字段" class="mono strong">'+esc(f.field)+'</td><td data-label="类型" class="mono">'+esc(f.type)+'</td><td data-label="备注" class="field-remark">'+mainHtml+'</td></tr>';
  if(wideHtml)h+='<tr class="remark-wide" data-search-row="'+rowSearch+'"><td colspan="4">'+wideHtml+'</td></tr>';
 });
 return h+'</tbody></table>';
}
/* every command's field table: collapsed by default, one-line summary */
function fieldsDetailsHtml(c,idx){
 var keys=c.fields.slice(0,3).map(function(f){return f.field;}).join('、');
 var h='<details class="fields" id="fields-'+idx+'"><summary>'
  +'<span class="fields-chev" aria-hidden="true">▸</span>'
  +'<span class="fields-count"><span class="fields-count-label">字段表 · </span>共 '+c.fields.length+' 个字段</span>'
  +(keys?'<span class="fields-keys mono">'+esc(keys)+(c.fields.length>3?' …':'')+'</span>'
        :'<span class="fields-keys">无字段，发送空 JSON 体 {}</span>')
  +'<span class="fields-hint" aria-hidden="true"></span></summary>';
 return h+fieldsTable(c)+noteHtml(c,idx)+'</details>';
}
/* Every example frame block is collapsible: one summary line (title,
   command code, byte count, copy) and the full frame folded below it.
   Builder packed frame / call code start open (current result); other
   examples start folded. Fold state lives only in the open page. */
function frameCodeOf(frame){
 var m=String(frame||'').match(/^FF\\d{4}(\\d{3})/);
 return m?m[1]:'';
}
function exampleFoldHtml(title,frame,open,opts){
 opts=opts||{};
 return '<details class="example-fold'+(opts.cls?' '+opts.cls:'')+'"'+(open?' open':'')+'>'
  +'<summary class="example-fold-head"><span class="example-fold-title'
  +(opts.labelCls?' '+opts.labelCls:'')+'">'+esc(title)+'</span>'
  +'<span class="example-fold-meta'+(opts.metaCls?' '+opts.metaCls:'')+'">'+byteLen(frame)+' 字节</span>'
  +'<button type="button" class="copy-btn" data-copy="'+esc(frame)+'">复制</button></summary>'
  +'<div class="output mono'+(opts.outCls?' '+opts.outCls:'')+'">'+esc(frame)+'</div></details>';
}
function examplesHtml(c){
 var h='';
 c.examples.forEach(function(e,n){
  var code=frameCodeOf(e);
  h+='<div class="example">'
   +exampleFoldHtml('示例报文'+(c.examples.length>1?' '+(n+1):'')+(code?' · '+code:''),e,false)
   +'</div>';
 });
 return h;
}
/* One rule for every command's note example frame: while it is identical
   to the packed frame below, the note keeps only the pointer -- the full
   frame is not in the note DOM at all (not hidden, not in an attribute).
   Editing the builder fields restores the original frame in the note;
   editing back to the default returns to the pointer. The original frame
   stays in DATA, so the protocol text is never hard-deleted. */
function noteFrameInnerHtml(frame){
 var copy='<button type="button" class="copy-btn" data-copy="'+esc(frame)+'">复制</button>';
 if(frame.length>220)
  return '<div class="note-frame"><details class="note-frame-long"><summary>示例帧（'+byteLen(frame)+' 字节）</summary><code>'+esc(frame)+'</code></details>'+copy+'</div>';
 return '<div class="note-frame"><code>'+esc(frame)+'</code>'+copy+'</div>';
}
function noteFrameHtml(idx){
 return '<span data-note-primary="'+idx+'" data-note-state="ref"><span class="note-frame-ref">（示例帧见下方）</span></span>';
}
function syncNoteFrame(card,idx,packedFrame){
 if(!card)return;
 var frame=(DATA[idx]&&DATA[idx].examples&&DATA[idx].examples[0])||'';
 card.querySelectorAll('[data-note-primary]').forEach(function(el){
  if(el.getAttribute('data-note-primary')!==String(idx))return;
  var state=(frame&&packedFrame!==frame)?'frame':'ref';
  if(el.getAttribute('data-note-state')===state)return;
  el.setAttribute('data-note-state',state);
  el.innerHTML=state==='frame'?noteFrameInnerHtml(frame)
   :'<span class="note-frame-ref">（示例帧见下方）</span>';
 });
}
/* Render the original note compactly, with its example frames back in
   place as copyable code. A note that is only "备注：例：FF…" adds
   nothing over the builder / example area, so no empty box is shown. */
function noteHtml(c,idx){
 var raw=String(c.note||'').trim();
 if(!raw||!noteResidual(raw,c.examples))return '';
 var items=[],pointerOnlyShown=false;
 raw.split('\\n').forEach(function(line){
  var text=line.trim();
  if(!text)return;
  text=text.replace(/^备注[:：]\\s*/,'');
  if(!text)return;
  var num='',m=text.match(/^(\\d+[.、]|\\(\\d+\\))\\s*/);
  if(m){num=m[1];text=text.slice(m[0].length);}
  if(/^(eg|例|示例)[:：]$/i.test(text)){
   var frameCount=c.examples.filter(function(f){return raw.indexOf(f)>=0;}).length;
   var egLabel=/^eg[:：]$/i.test(text)?'eg 示例':text.replace(/[:：]$/,'');
   items.push('<div class="note-item"><div class="note-body"><span class="note-text note-eg">'
    +esc(egLabel)+'（共 '+frameCount+' 条）：</span></div></div>');
   return;
  }
  /* split the line around any example frames it embeds, in order */
  var parts=[{text:text}];
  c.examples.forEach(function(frame){
   var next=[];
   parts.forEach(function(part){
    if(part.frame||part.text.indexOf(frame)<0){next.push(part);return;}
    var segs=part.text.split(frame);
    segs.forEach(function(seg,i){
     if(seg.trim())next.push({text:seg.trim()});
     if(i<segs.length-1)next.push({frame:frame});
    });
   });
   parts=next;
  });
  var body=parts.map(function(part){
   if(part.frame){
    /* 首例下发帧：与组包帧逐字相同时备注只留指针（syncNoteFrame 切换
       DOM 内容，不留隐藏整帧），改字段后恢复原文帧；其余帧下方示例区
       已有同一帧，备注里同样只留指针，不再整帧重复 */
    if(isDownlink(c)&&part.frame===c.examples[0])return noteFrameHtml(idx);
    return '<span class="note-frame-ref">（示例帧见下方）</span>';
   }
   var sub=/^(注|注意|说明)[:：]/.test(part.text);
   return '<span class="note-text'+(sub?' note-sub':'')+'">'+esc(part.text)+'</span>';
  }).join('');
  var pointerOnly=!num&&body==='<span class="note-frame-ref">（示例帧见下方）</span>';
  if(pointerOnly&&pointerOnlyShown)return;
  if(pointerOnly)pointerOnlyShown=true;
  if(body)items.push('<div class="note-item">'+(num?'<span class="note-num">'+esc(num)+'</span>':'')
   +'<div class="note-body">'+body+'</div></div>');
 });
 if(!items.length)return '';
 return '<div class="note"><span class="note-title">备注</span><div class="note-items">'
  +items.join('')+'</div></div>';
}

/* per-downlink example + packet builder */
var GEN_EXAMPLES={"12": {"code": "612", "body": "{\\"dbPosEcefX\\":0.0,\\"dbPosEcefY\\":0.0,\\"dbPosEcefZ\\":0.0,\\"dbVelEcefX\\":0.0,\\"dbVelEcefY\\":0.0,\\"dbVelEcefZ\\":0.0,\\"dbAccEcefX\\":0.0,\\"dbAccEcefY\\":0.0,\\"dbAccEcefZ\\":0.0,\\"dbJerkEcefX\\":0.0,\\"dbJerkEcefY\\":0.0,\\"dbJerkEcefZ\\":0.0,\\"dbFlag\\":-1}"}};
/* 606/607/626 examples are user-supplied real ephemeris frames, kept verbatim
   in DATA examples above (not protocol-text examples, no generated values);
   keyed by builder idx then iType: 0 GPS / 1 BDS / 2 GLONASS / 3 GAL */
var REAL_EPHEMERIS={
 6:{'0':{label:'真实示例 · GPS',frame:DATA[6].examples[0]},'1':{label:'真实示例 · BDS',frame:DATA[6].examples[1]}},
 7:{'2':{label:'真实示例 · GLONASS',frame:DATA[7].examples[0]}},
 24:{'3':{label:'真实示例 · GAL',frame:DATA[24].examples[0]}}
};
function realEphemeris(idx){return (typeof REAL_EPHEMERIS!=='undefined'&&REAL_EPHEMERIS[idx])||null;}
function realExampleFor(idx,iType){var m=realEphemeris(idx);return m?(m[String(iType)]||null):null;}
function realExampleInnerHtml(e){
 return exampleFoldHtml(e.label,e.frame,false);
}
function realExamplesHtml(idx){
 var m=realEphemeris(idx);if(!m)return '';
 var h='';
 Object.keys(m).forEach(function(k){
  h+='<div class="example real-example hidden" data-itype="'+k+'" data-real-state="hidden"></div>';
 });
 return h;
}
/* same rule as note frames: a real-example block identical to the packed
   frame is emptied (no hidden full frame in the DOM); editing fields or
   switching iType restores it, the other system (606 BDS) stays shown */
function syncRealExamples(box,idx,packedFrame){
 box.querySelectorAll('.real-example').forEach(function(el){
  var e=realExampleFor(idx,el.getAttribute('data-itype'));
  var show=!!e&&e.frame!==packedFrame;
  var state=show?'shown':'hidden';
  if(el.getAttribute('data-real-state')===state)return;
  el.setAttribute('data-real-state',state);
  el.classList.toggle('hidden',!show);
  el.innerHTML=show?realExampleInnerHtml(e):'';
 });
}
/* load one iType's real frame as builder defaults, preserving raw literals
   (0.0, scientific notation); fields absent from that frame are hidden and
   not packed, so only fields relevant to the iType go into the frame */
function applyRealExample(box,idx,iType){
 var e=realExampleFor(idx,iType);if(!e)return false;
 var body=e.frame.slice(9),parsed={},raw=rawLiterals(body);
 try{parsed=JSON.parse(body);}catch(err){return false;}
 var selected=[],values={};
 box.querySelectorAll('.field-row').forEach(function(row){
  var field=row.getAttribute('data-field');
  var has=Object.prototype.hasOwnProperty.call(parsed,field);
  row.classList.toggle('hidden',!has);
  if(has){
   selected.push(field);
   values[field]=typeof parsed[field]==='string'?parsed[field]:(raw[field]||JSON.stringify(parsed[field]));
   row.querySelector('.field-value').value=values[field];
  }
 });
 if(BUILDERS[idx]){BUILDERS[idx].selected=selected;BUILDERS[idx].values=Object.assign({},BUILDERS[idx].values,values);}
 var lab=box.querySelector('.real-eph-label');if(lab)lab.textContent=e.label;
 return true;
}
function maybeApplyRealExample(box,target){
 if(!target.classList.contains('field-value'))return;
 var row=target.closest?target.closest('.field-row'):null;
 if(row&&row.getAttribute('data-field')==='iType')
  applyRealExample(box,box.getAttribute('data-builder'),target.value);
}
var BUILDERS={};
function isDownlink(c){return c.dir.indexOf('上位机')===0;}

/* query -> feedback mapping per protocol text (not a blind +50) */
var QUERY_FEEDBACK={
 39:{codes:['681'],target:59},40:{codes:['682'],target:60},
 41:{codes:['786'],target:61},
 42:{codes:['787'],target:62},
 43:{codes:['685'],target:63},
 44:{codes:['600'],target:0,note:'反馈就是 600 心跳本身，不是 686。'},
 45:{codes:['687'],target:64},46:{codes:['688'],target:65},
 47:{codes:['781'],target:67},48:{codes:['782'],target:68},49:{codes:['783'],target:69},
 50:{codes:['784'],target:70},51:{codes:['785'],target:71},52:{codes:['788'],target:72},
 53:{codes:['789'],target:73},54:{codes:['790'],target:74,exNote:'原文示例帧编号写为 789'},
 55:{codes:['791'],target:75},56:{codes:['792'],target:76},57:{codes:['793'],target:77},
 58:{codes:['794'],target:78}
};
var FEEDBACK_QUERY={
 0:{codes:['636'],target:44,note:'636 查询的反馈就是本条 600 心跳，不是 686。'},
 59:{codes:['631'],target:39},60:{codes:['632'],target:40},
 61:{codes:['736'],target:41},
 62:{codes:['737'],target:42},
 63:{codes:['635'],target:43},64:{codes:['637'],target:45},65:{codes:['638'],target:46},
 66:{codes:['636'],target:44,note:'反馈就是 600 心跳本身，不是 686；字段与示例见必要命令中的 600。'},
 67:{codes:['731'],target:47},68:{codes:['732'],target:48},69:{codes:['733'],target:49},
 70:{codes:['734'],target:50},71:{codes:['735'],target:51},72:{codes:['738'],target:52},
 73:{codes:['739'],target:53},74:{codes:['740'],target:54},75:{codes:['741'],target:55},
 76:{codes:['742'],target:56},77:{codes:['743'],target:57},78:{codes:['744'],target:58}
};
/* every downlink outputs feedback: query -> dedicated entry above;
   setting/control -> generic +50 entry (idx 38), e.g. 601 -> 651, 702 -> 752 */
function feedbackInfo(idx){
 var q=QUERY_FEEDBACK[idx];
 if(q)return {codes:q.codes,target:q.target,note:q.note,exNote:q.exNote,kind:'query'};
 var c=DATA[idx];
 if(c&&c.cat==='control')
  return {codes:c.codes.map(function(cd){return String(parseInt(cd,10)+50);}),target:38,kind:'control'};
 return null;
}
function linkBadge(idx){
 var q=feedbackInfo(idx);
 if(q)return '<a class="tag fb-badge" href="#'+cmdId(DATA[q.target],q.target)+'">反馈：'+esc(q.codes.join(' / '))+'</a>';
 var f=FEEDBACK_QUERY[idx];
 if(f)return '<a class="tag fb-badge" href="#'+cmdId(DATA[f.target],f.target)+'">对应查询：'+esc(f.codes.join(' / '))+'</a>';
 return '';
}
function linkNote(idx){
 var m=feedbackInfo(idx)||FEEDBACK_QUERY[idx];
 return (m&&m.note)?'<p class="key">'+esc(m.note)+'</p>':'';
}
function feedbackExampleHtml(idx,selectedCode){
 var q=feedbackInfo(idx);if(!q)return '';
 var fb=DATA[q.target],ex='',body='',generated=false,suffix='';
 if(q.kind==='control'){
  /* generic +50 body from the feedback entry, renumbered to this command */
  var gm=(fb.examples[0]||'').match(/^FF\\d{4}\\d{3}([\\s\\S]*)$/);
  body=gm?gm[1]:'{"sDevNum":"","iState":1}';
  var fbCode=String(parseInt(selectedCode||DATA[idx].codes[0],10)+50);
  ex='FF'+String(byteLen(body)).padStart(4,'0')+fbCode+body;
  suffix=' · 设备返回，iState：0 失败 / 1 成功 / 2 不支持';
 }else{
  ex=fb.examples[0]||'';
  if(!ex){
   var obj={};
   fb.fields.forEach(function(f){
    var ty=(f.type||'').toLowerCase();
    obj[f.field]=(ty==='string')?'':((ty==='array')?[]:(((ty==='float'||ty==='double'))?0.0:0));
   });
   body=JSON.stringify(obj);
   ex='FF'+String(byteLen(body)).padStart(4,'0')+q.codes[0]+body;
   generated=true;
  }else{
   var em=ex.match(/^FF\\d{4}\\d{3}([\\s\\S]*)$/);
   body=em?em[1]:ex;
  }
  suffix=(q.exNote?' · '+q.exNote:'')+(generated?' · 原文无示例，按反馈字段表生成':'');
 }
 var shownCode=(q.kind==='control')?String(parseInt(selectedCode||DATA[idx].codes[0],10)+50):q.codes.join(' / ');
 var label='反馈报文（'+shownCode+'）'+suffix;
 /* when the builder offers several command numbers, the feedback number follows the choice */
 var map={};
 if(q.kind==='control'||DATA[idx].codes.length>1)
  DATA[idx].codes.forEach(function(cd,i){if(q.codes[i])map[cd]=q.codes[i];});
 var h='<div class="example feedback-example" data-fb-map="'+esc(JSON.stringify(map))+'" data-fb-body="'+esc(body)+'" data-fb-suffix="'+esc(suffix)+'">';
 h+=exampleFoldHtml(label,ex,false,{labelCls:'fb-label',metaCls:'fb-bytes',outCls:'fb-out'});
 if(q.kind==='query'&&fb.examples.length>1){
  h+='<details class="longex"><summary>反馈其余示例（'+(fb.examples.length-1)+'）</summary>';
  fb.examples.slice(1).forEach(function(e){
   h+='<div class="example"><div class="example-head"><span>反馈报文</span><button type="button" class="copy-btn" data-copy="'+esc(e)+'">复制</button></div>';
   if(e.length>220)h+='<details class="longex"><summary>展开反馈示例（较长，'+byteLen(e)+' 字节）</summary><div class="output mono">'+esc(e)+'</div></details>';
   else h+='<div class="output mono">'+esc(e)+'</div>';
   h+='</div>';
  });
  h+='</details>';
 }
 return h+'</div>';
}
/* mainstream-language frame builders: helper shown in access section, call generated per command */
var LANGS=[
['python','Python',\`import json

def build_frame(code, payload):
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    return b"FF" + f"{len(body):04d}".encode() + str(code).encode() + body

# 发送到设备 9099：
# sock.sendto(build_frame("601", {"dbLon": 104.0759937, "dbLat": 30.5611823, "dbAlt": 500}), (device_ip, 9099))\`],
['c','C',\`#include <stdio.h>
#include <string.h>

/* 返回帧长，失败返回 -1；json_body 为 JSON 字符串 */
int build_frame(char *out, size_t cap, const char *code, const char *json_body) {
    size_t body_len = strlen(json_body);
    int n;
    if (body_len > 9999) return -1;
    n = snprintf(out, cap, "FF%04zu%s%s", body_len, code, json_body);
    return (n < 0 || (size_t)n >= cap) ? -1 : n;
}

/* 发送到设备 9099：sendto(sock, frame, frame_len, 0, (struct sockaddr *)&dev, sizeof dev); */\`],
['cpp','C++',\`#include <cstdio>
#include <string>

std::string build_frame(const std::string &code, const std::string &json_body) {
    char head[16];
    std::snprintf(head, sizeof head, "FF%04zu%s", json_body.size(), code.c_str());
    return std::string(head) + json_body;
}

// 发送到设备 9099：sendto(sock, frame.data(), frame.size(), 0, ...);\`],
['csharp','C#',\`using System;
using System.Text;

static byte[] BuildFrame(string code, string jsonBody)
{
    byte[] body = Encoding.UTF8.GetBytes(jsonBody);
    byte[] head = Encoding.ASCII.GetBytes($"FF{body.Length:D4}{code}");
    byte[] frame = new byte[head.Length + body.Length];
    Buffer.BlockCopy(head, 0, frame, 0, head.Length);
    Buffer.BlockCopy(body, 0, frame, head.Length, body.Length);
    return frame;
}

// 发送到设备 9099：udp.Send(frame, frame.Length, deviceIp, 9099);\`],
['java','Java',\`import java.nio.charset.StandardCharsets;

static byte[] buildFrame(String code, String jsonBody) {
    byte[] body = jsonBody.getBytes(StandardCharsets.UTF_8);
    byte[] head = String.format("FF%04d%s", body.length, code)
            .getBytes(StandardCharsets.US_ASCII);
    byte[] frame = new byte[head.length + body.length];
    System.arraycopy(head, 0, frame, 0, head.length);
    System.arraycopy(body, 0, frame, head.length, body.length);
    return frame;
}

// 发送到设备 9099：socket.send(new DatagramPacket(frame, frame.length, deviceAddr, 9099));\`],
['go','Go',\`import "fmt"

func buildFrame(code, jsonBody string) []byte {
    return []byte(fmt.Sprintf("FF%04d%s%s", len(jsonBody), code, jsonBody))
}

// 发送到设备 9099：conn.WriteToUDP(frame, deviceAddr)\`],
['javascript','JavaScript (Node.js)',\`function buildFrame(code, payload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8");
  const head = Buffer.from("FF" + String(body.length).padStart(4, "0") + code);
  return Buffer.concat([head, body]);
}

// 发送到设备 9099：socket.send(frame, 9099, deviceIp);\`],
['rust','Rust',\`fn build_frame(code: &str, json_body: &str) -> Vec<u8> {
    format!("FF{:04}{}{}", json_body.len(), code, json_body).into_bytes()
}

// 发送到设备 9099：socket.send_to(&frame, (device_ip, 9099))?;\`]
];
var currentLang='python';
function langHelper(lang){
 for(var i=0;i<LANGS.length;i++)if(LANGS[i][0]===lang)return LANGS[i][2];
 return LANGS[0][2];
}
function quoted(s,lang){
 var out='"';
 for(var i=0;i<s.length;i++){
  var ch=s[i],cp=s.charCodeAt(i);
  if(ch==='"')out+='\\\\"';
  else if(ch==='\\\\')out+='\\\\\\\\';
  else if(ch==='\\n')out+='\\\\n';
  else if(ch==='\\r')out+='\\\\r';
  else if(ch==='\\t')out+='\\\\t';
  else if(cp<0x20){
   if(lang==='rust')out+='\\\\u{'+cp.toString(16)+'}';
   else if(lang==='csharp')out+='\\\\u'+cp.toString(16).padStart(4,'0');
   else out+='\\\\'+cp.toString(8).padStart(3,'0');
  }
  else out+=ch;
 }
 return out+'"';
}
function callCode(lang,code,body,parsed){
 var q=quoted(body,lang);
 if(lang==='python')return 'frame = build_frame("'+code+'", '+pyLiteral(parsed)+')';
 if(lang==='javascript')return 'const frame = buildFrame("'+code+'", '+body+');';
 if(lang==='c'){
  var size=Math.max(64,byteLen(body)+16);
  return 'char frame['+size+'];\\nint frame_len = build_frame(frame, sizeof frame, "'+code+'", '+q+');';
 }
 if(lang==='cpp')return 'auto frame = build_frame("'+code+'", '+q+');';
 if(lang==='csharp')return 'byte[] frame = BuildFrame("'+code+'", '+q+');';
 if(lang==='java')return 'byte[] frame = buildFrame("'+code+'", '+q+');';
 if(lang==='go'){
  var lit=(body.indexOf('\`')<0&&body.indexOf('\\r')<0)?('\`'+body+'\`'):JSON.stringify(body);
  return 'frame := buildFrame("'+code+'", '+lit+')';
 }
 if(lang==='rust')return 'let frame = build_frame("'+code+'", '+q+');';
 return body;
}
function rawLiterals(body){
 var out={},i=0,n=body.length;
 function ws(){while(i<n&&/\\s/.test(body[i]))i++;}
 function scanString(){
  var start=i;i++;
  while(i<n){if(body[i]==='\\\\')i+=2;else if(body[i]==='"'){i++;break;}else i++;}
  return body.slice(start,i);
 }
 ws();if(body[i]!=='{')return out;i++;
 while(i<n){
  ws();if(body[i]==='}'){i++;break;}
  if(body[i]!== '"')break;
  var key;try{key=JSON.parse(scanString());}catch(e){break;}
  ws();if(body[i]===':')i++;ws();
  var start=i;
  if(body[i]==='"')scanString();
  else if(body[i]==='{'||body[i]==='['){
   var depth=0;
   while(i<n){
    if(body[i]==='"'){scanString();continue;}
    if(body[i]==='{'||body[i]==='[')depth++;
    else if(body[i]==='}'||body[i]===']'){depth--;i++;if(depth===0)break;continue;}
    i++;
   }
  }else{while(i<n&&body[i]!==','&&body[i]!=='}')i++;}
  out[key]=body.slice(start,i).trim();
  ws();if(body[i]===',')i++;
 }
 return out;
}
function defaultFieldValue(type){
 var t=String(type||'').toLowerCase();
 if(t==='string')return '';
 if(t==='float'||t==='double')return '0.0';
 return '0';
}
/* fields whose remark enumerates concrete values (e.g. 1:一档(默认档位) 2:二档 3:三档(坠机档位),
   0表示关闭，1表示打开, fixed “REBOOT”/“UPDATE”) become a <select>, not a free-text input.
   Ranges (0~360, 1~12) and bit masks (Bit0:...) stay as inputs. */
function enumOptions(f){
 var r=String(f.remark||''),t=String(f.type||'').toLowerCase();
 if(t==='string'){
  var sm=r.match(/^\\s*[“"]([A-Z]+)[”"]\\s*[:：]?\\s*([\\s\\S]*)$/);
  return sm?[{value:sm[1],label:sm[2].trim()||f.name}]:null;
 }
 if(t!=='int'&&t!=='byte'&&t!=='char')return null;
 if(/bit/i.test(r))return null;
 if(/\\d\\s*[~～]\\s*\\d/.test(r))return null;
 var fm=r.match(/固定为\\s*(-?\\d+)(?:表示)?([^\\n；;，,]*)/);
 if(fm)return [{value:fm[1],label:fm[2].trim()||'固定值'}];
 var dm=r.match(/默认为\\s*(-?\\d+)/);
 if(dm)return [{value:dm[1],label:'默认值'}];
 if(/^\\s*-?\\d+\\s*$/.test(r))return [{value:r.trim(),label:f.name}];
 var opts=[],seen={},re=/(?:^|[\\n；;，,、：:向])\\s*(-?\\d+)\\s*(?:[:：]|表示)\\s*([^；;，,\\n]+)/g,m;
 while((m=re.exec(r))!==null){
  var label=m[2].trim().replace(/^表示/,'').replace(/。$/,'').replace(/(其它|其他).*$/,'').trim();
  if(!label||seen[m[1]])continue;
  seen[m[1]]=true;opts.push({value:m[1],label:label});
 }
 return opts.length?opts:null;
}
/* bitmap fields: toggle chips instead of hand-typed integers.
   Bit definitions follow the protocol text per field; 628 skips Bit7/Bit15/Bit18,
   783 lists only Bit0/Bit1, status words are 8-bit strings B7..B0. */
var FREQ_GROUPS=['GPS','BDS','GLO','GAL','QZSS','NAVIC'];
function freqBits(exclude){
 var out=[];
 FREQ.forEach(function(name,i){
  if(exclude&&exclude.indexOf(i)>=0)return;
  out.push({bit:i,label:name,group:name.split('-')[0]});
 });
 return out;
}
function statusBits(labels){return labels.map(function(label,i){return {bit:i,label:label};});}
var WORK_STA_BITS=statusBits(['时钟状态','保留','星历有效状态','射频模块工作状态','GNSS发射开关','发射通道工作状态','FPGA工作状态','保留']);
var BITMAP_DEFS={
 '0:iDevType':{bits:freqBits(),freq:true,one:'可用',zero:'不可用',countLabel:'可用'},
 '0:iFreqSwitchSta':{bits:freqBits(),freq:true,one:'开',zero:'关',countLabel:'开'},
 '0:iEmitMode':{bits:[{bit:0,label:'发射诱骗信号模式'},{bit:1,label:'打开发射干扰'},{bit:2,label:'打开发射单载波'},{bit:7,label:'高级功能（自适应检测关闭发射）'}],one:'置位',zero:'未置位',countLabel:'置位',note:'其他 Bit 保留。'},
 '0:sTsSyncSta':{bits:statusBits(['接收机工作状态','接收机定位状态','接收机闰秒有效状态','时间同步状态','保留','保留','保留','接收机天线连接状态']),status:true,one:'异常',zero:'正常',countLabel:'置位'},
 '0:sWorkStaL1':{bits:WORK_STA_BITS,status:true,one:'异常',zero:'正常',countLabel:'置位'},
 '0:sWorkStaB1I':{bits:WORK_STA_BITS,status:true,one:'异常',zero:'正常',countLabel:'置位'},
 '0:sWorkStaG1':{bits:WORK_STA_BITS,status:true,one:'异常',zero:'正常',countLabel:'置位'},
 '0:sWorkStaE1':{bits:WORK_STA_BITS,status:true,one:'异常',zero:'正常',countLabel:'置位'},
 '23:iSwitchEmitAsType':{bits:freqBits(),freq:true,one:'开启发射',zero:'关闭发射',countLabel:'已选',basic:true,tag:'只适用于便携式产品'},
 '27:iFreqSignalEn':{bits:freqBits([7,15,18]),freq:true,one:'开',zero:'关',countLabel:'已选',basic:true,note:'原文未定义 Bit7、Bit15、Bit18，不要置位。'},
 '69:iARMDevSta':{bits:[{bit:0,label:'串口'},{bit:1,label:'网口'}],one:'异常',zero:'正常',countLabel:'异常',note:'原文仅列 Bit0、Bit1，其余以“…”省略。'},
 '73:sWorkSta':{bits:WORK_STA_BITS,status:true,one:'异常',zero:'正常',countLabel:'置位',nested:true},
 '74:iSupportOptMode':{bits:[{bit:0,label:'参数操作模式'},{bit:1,label:'图形操作模式'}],one:'支持',zero:'不支持',countLabel:'支持',note:'Bit2–31 保留。'}
};
/* band presets by centre frequency; intersected with the field's defined bits,
   so 628 iFreqSignalEn automatically drops its undefined Bit7/Bit15/Bit18.
   Neither band includes Bit22 NAVIC-S (S band, ~2492 MHz):
   1.5G + 1.2G + NAVIC-S = all 28 frequencies. */
var BAND_PRESETS=[
 {id:'band15',label:'1.5G频点',range:'约1.5–1.6 GHz，L1/E1/B1频段',entries:[[0,'1575.42 MHz'],[1,'1561.098 MHz'],[2,'约1602 MHz'],[3,'1575.42 MHz'],[9,'1575.42 MHz'],[17,'1575.42 MHz'],[18,'1575.42 MHz'],[21,'1575.42 MHz'],[23,'1575.42 MHz'],[24,'约1601 MHz'],[26,'1575.42 MHz']]},
 {id:'band12',label:'1.2G频点',range:'约1.17–1.28 GHz，L2/L5/E5/B2/B3频段',entries:[[4,'1227.60 MHz'],[5,'约1246 MHz'],[6,'1176.45 MHz'],[7,'1207.14 MHz'],[8,'1268.52 MHz'],[10,'1176.45 MHz'],[11,'1207.14 MHz'],[12,'1176.45 MHz'],[13,'1207.14 MHz'],[14,'1278.75 MHz'],[15,'约1202 MHz'],[16,'1176.45 MHz'],[19,'1227.60 MHz'],[20,'1176.45 MHz'],[25,'约1248 MHz'],[27,'1227.60 MHz']]}
];
function bandPreset(id){
 for(var i=0;i<BAND_PRESETS.length;i++)if(BAND_PRESETS[i].id===id)return BAND_PRESETS[i];
 return null;
}
function bandPresetBits(def,preset){
 var allowed={};
 def.bits.forEach(function(b){allowed[b.bit]=true;});
 return preset.entries.filter(function(e){return allowed[e[0]];});
}
function bandPresetValue(def,preset){
 var v=0;
 bandPresetBits(def,preset).forEach(function(e){v|=1<<e[0];});
 return v>>>0;
}
function bandPresetTitle(def,preset){
 var included=bandPresetBits(def,preset);
 var excluded=preset.entries.filter(function(e){return included.indexOf(e)<0;});
 return preset.label+'（'+preset.range+'，共'+included.length+'个）：'
  +included.map(function(e){return FREQ[e[0]]+'（Bit'+e[0]+'，'+e[1]+'）';}).join('、')
  +'。不含 Bit22 NAVIC-S（S频段约2492 MHz）'
  +(excluded.length?'；原文未定义 '+excluded.map(function(e){return 'Bit'+e[0];}).join('、')+'，未包含':'')
  +'。';
}
function bitmapDef(idx,field){return BITMAP_DEFS[idx+':'+field]||null;}
function bitmapMask(def){var m=0;def.bits.forEach(function(b){m|=1<<b.bit;});return m>>>0;}
function bitmapMaxBit(def){return Math.max.apply(null,def.bits.map(function(b){return b.bit;}));}
function bitmapBinary(def,value){
 var width=def.status?8:(bitmapMaxBit(def)+1);
 var s=(value>>>0).toString(2).padStart(width,'0');
 var pad=(4-s.length%4)%4;
 s='0'.repeat(pad)+s;
 return s.replace(/(.{4})(?=.)/g,'$1 ');
}
function bitmapCount(def,value){
 return def.bits.filter(function(b){return ((value>>>b.bit)&1)===1;}).length;
}
function bitmapSummary(def,value){
 return '十进制 '+value+' · 十六进制 0x'+(value>>>0).toString(16).toUpperCase()
  +' · 二进制 '+bitmapBinary(def,value)
  +' · '+def.countLabel+' '+bitmapCount(def,value)+'/'+def.bits.length;
}
function bitmapChipsHtml(def,value,editable,known){
 var groups=[];
 if(def.freq){
  FREQ_GROUPS.forEach(function(g){
   var bs=def.bits.filter(function(b){return b.group===g;});
   if(bs.length)groups.push([g,bs]);
  });
 }else{
  groups.push([def.status?'状态位':'位定义',def.bits]);
 }
 var h='<div class="bitmap-groups">';
 groups.forEach(function(pair){
  h+='<div class="bitmap-group"><span class="bitmap-group-label mono">'+esc(pair[0])+'</span><div class="bitmap-chips">';
  pair[1].forEach(function(b){
   var on=!!known&&(((value>>>b.bit)&1)===1);
   var cls='bit-chip'+(b.label==='保留'?' reserved':'')+(known?'':' unknown');
   var inner='<span class="mono strong">'+esc(b.label)+'</span> <small>Bit'+b.bit+'</small>';
   var tip=b.label+' · Bit'+b.bit+' · 当前 '+(on?('1 = '+def.one):('0 = '+def.zero));
   if(editable)
    h+='<button type="button" class="'+cls+'" data-bit="'+b.bit+'" data-bit-label="'+esc(b.label)+'" aria-pressed="'+on+'" aria-label="'+esc(tip)+'" title="'+esc(tip)+'">'+inner+'</button>';
   else
    h+='<span class="'+cls+'" data-on="'+on+'" title="'+esc(tip)+'">'+inner+'</span>';
  });
  h+='</div></div>';
 });
 return h+'</div>';
}
function bitmapFoldValueText(def,value){
 if(def.status)
  return '原始值 '+bitmapRawString(value)+' · '+def.countLabel+' '
   +bitmapCount(def,value)+'/'+def.bits.length;
 return '十进制 '+value+' · 十六进制 0x'+(value>>>0).toString(16).toUpperCase()
  +' · '+def.countLabel+' '+bitmapCount(def,value)+'/'+def.bits.length;
}
function bitmapEditableHtml(def,valueStr,field,name){
 var value=parseInt(valueStr,10);
 if(isNaN(value))value=0;
 var h='<div class="bitmap"><details class="bitmap-fold" data-bitmap-fold="'+esc(field)+'">';
 h+='<summary class="bitmap-fold-head"><b class="mono">'+esc(field)+'</b>'
  +(name?'<span>'+esc(name)+'</span>':'')
  +'<span class="bitmap-summary mono" aria-live="polite">'+esc(bitmapSummary(def,value))+'</span>'
  +'<span class="bitmap-fold-state" data-initial="'+value+'"></span></summary>'
  +'<div class="bitmap-fold-body">';
 h+='<div class="bitmap-actions">';
 h+='<button type="button" class="copy-btn bitmap-preset" data-bitmap-preset="all">全选</button>';
 h+='<button type="button" class="copy-btn bitmap-preset" data-bitmap-preset="clear">清空</button>';
 if(def.basic){
  h+='<button type="button" class="copy-btn bitmap-preset" data-bitmap-preset="basic">基础四频点</button>';
  BAND_PRESETS.forEach(function(p){
   h+='<button type="button" class="copy-btn bitmap-preset" data-bitmap-preset="'+p.id+'" title="'+esc(bandPresetTitle(def,p))+'">'+esc(p.label)+'</button>';
  });
 }
 h+='<span class="bitmap-hint">点选频点开关 · 1 = '+esc(def.one)+'，0 = '+esc(def.zero)+'</span></div>';
 h+=bitmapChipsHtml(def,value,true,true);
 if(def.note)h+='<p class="bitmap-note">'+esc(def.note)+'</p>';
 h+='<details class="bitmap-num"><summary>直接输数字（高级）</summary>';
 h+='<input type="text" inputmode="numeric" class="mono field-value" value="'+esc(valueStr)+'" aria-label="'+esc(field)+' 的值（十进制）" spellcheck="false">';
 h+='<div class="bitmap-error" role="alert"></div></details></div></details></div>';
 return h;
}
function syncBitmapRow(row,def){
 var input=row.querySelector('.field-value');
 if(!input||!def)return;
 var raw=input.value.trim();
 var value=/^-?\\d+$/.test(raw)?parseInt(raw,10):NaN;
 var summary=row.querySelector('.bitmap-summary');
 var err=row.querySelector('.bitmap-error');
 row.querySelectorAll('.bit-chip[data-bit]').forEach(function(chip){
  var bit=parseInt(chip.getAttribute('data-bit'),10);
  var on=!isNaN(value)&&((value>>>bit)&1)===1;
  chip.setAttribute('aria-pressed',on?'true':'false');
  var tip=chip.getAttribute('data-bit-label')+' · Bit'+bit+' · 当前 '+(on?('1 = '+def.one):('0 = '+def.zero));
  chip.setAttribute('title',tip);chip.setAttribute('aria-label',tip);
 });
 if(isNaN(value)){
  if(summary)summary.textContent='—';
  if(err)err.textContent='';
  return;
 }
 if(summary)summary.textContent=bitmapSummary(def,value);
 var foldState=row.querySelector('.bitmap-fold-state');
 if(foldState){
  var initial=parseInt(foldState.getAttribute('data-initial'),10)||0;
  foldState.textContent=value!==initial?'已修改（示例值 '+initial+'）':'';
  foldState.classList.toggle('modified',value!==initial);
 }
 var outside=value<0||(((value>>>0)&~bitmapMask(def))!==0);
 if(err)err.textContent=outside
  ?('超出原文位定义：最高 Bit'+bitmapMaxBit(def)+(def.note?'；'+def.note:''))
  :'';
}
/* interactive bitmap parser for report/feedback commands, seeded from the example value.
   Clicking chips or editing the value updates only this panel, never the builder. */
function exampleObject(c){
 var m=(c.examples[0]||'').match(/^FF\\d{4}\\d{3}([\\s\\S]*)$/);
 if(!m)return {};
 try{return JSON.parse(m[1]);}catch(e){return {};}
}
function bitmapRawString(value){return (value>>>0).toString(2).padStart(8,'0');}
function bitmapPanelStateText(def,known,initial,value){
 if(!known)return value===initial?'原文示例未给出该字段值，当前为 0':'已修改（原文示例未给出该字段值）';
 if(value===initial)return '当前为示例值';
 return '已修改（示例值 '+(def.status?bitmapRawString(initial):initial)+'）';
}
function readonlyBitmapPanel(f,def,obj,idx){
 var known=false,value=0,raw='';
 if(def.nested){
  Object.keys(obj).forEach(function(k){
   var v=obj[k];
   if(!known&&Array.isArray(v)&&v[0]&&typeof v[0].sWorkSta==='string'){
    known=true;raw=v[0].sWorkSta;value=parseInt(raw,2)||0;
   }
  });
 }else if(Object.prototype.hasOwnProperty.call(obj,f.field)){
  known=true;raw=obj[f.field];
  value=def.status?(parseInt(String(raw),2)||0):(Number(raw)||0);
 }
 value=value>>>0;
 var fieldLabel=def.nested?'aFreqInfo*.sWorkSta':f.field;
 var h='<div class="bitmap-panel" id="bitmap-'+idx+'-'+esc(f.field)+'" data-bitmap-panel data-idx="'+idx+'" data-field="'+esc(f.field)
  +'" data-initial="'+value+'" data-known="'+known+'" data-value="'+value+'">'
  +'<details class="bitmap-fold" data-bitmap-fold="'+esc(f.field)+'">'
  +'<summary class="bitmap-fold-head"><b class="mono">'+esc(fieldLabel)+'</b><span>'+esc(f.name)
  +'</span><span class="tag">可点击解析</span>'
  +'<span class="bitmap-fold-value mono">'+esc(bitmapFoldValueText(def,value))+'</span>'
  +'<span class="bitmap-parse-state">'+esc(bitmapPanelStateText(def,known,value,value))+'</span></summary>'
  +'<div class="bitmap-fold-body">';
 h+='<div class="bitmap-summary mono bitmap-parse-summary" aria-live="polite">';
 if(def.status){
  h+='<label>原始值 <input type="text" inputmode="numeric" maxlength="8" class="mono bitmap-parse-raw" value="'
   +bitmapRawString(value)+'" aria-label="'+esc(fieldLabel)+' 原始值（8 位 01 字符串，B7 在最左）" spellcheck="false"></label>'
   +'<span>二进制 <span class="bitmap-parse-binary">'+esc(bitmapBinary(def,value))+'</span></span>'
   +'<span>'+esc(def.countLabel)+' <span class="bitmap-parse-count">'+bitmapCount(def,value)+'/'+def.bits.length+'</span></span>';
 }else{
  h+='<label>十进制 <input type="text" inputmode="numeric" class="mono bitmap-parse-dec" value="'+value
   +'" aria-label="'+esc(fieldLabel)+' 十进制值" spellcheck="false"></label>'
   +'<label>十六进制 <input type="text" class="mono bitmap-parse-hex" value="0x'+value.toString(16).toUpperCase()
   +'" aria-label="'+esc(fieldLabel)+' 十六进制值" spellcheck="false"></label>'
   +'<span>二进制 <span class="bitmap-parse-binary">'+esc(bitmapBinary(def,value))+'</span></span>'
   +'<span>'+esc(def.countLabel)+' <span class="bitmap-parse-count">'+bitmapCount(def,value)+'/'+def.bits.length+'</span></span>';
 }
 h+='</div><div class="bitmap-parse-error" role="alert"></div>';
 h+='<div class="bitmap-actions">';
 h+='<button type="button" class="copy-btn bitmap-parse-preset" data-parse-preset="all">全选</button>';
 h+='<button type="button" class="copy-btn bitmap-parse-preset" data-parse-preset="clear">清空</button>';
 if(def.freq){
  h+='<button type="button" class="copy-btn bitmap-parse-preset" data-parse-preset="basic">基础四频点</button>';
  BAND_PRESETS.forEach(function(pr){
   h+='<button type="button" class="copy-btn bitmap-parse-preset" data-parse-preset="'+pr.id+'" title="'+esc(bandPresetTitle(def,pr))+'">'+esc(pr.label)+'</button>';
  });
 }
 h+='<button type="button" class="copy-btn bitmap-parse-preset" data-parse-preset="restore">恢复示例值</button>';
 h+='<span class="bitmap-hint">点小块切换，或直接改上面的数值</span></div>';
 h+=bitmapChipsHtml(def,value,true,known);
 h+='<p class="bitmap-note">1 = '+esc(def.one)+'，0 = '+esc(def.zero)
  +(def.status?'；格式 B7B6B5B4B3B2B1B0，字符串最左一位是 B7。':'。')
  +(def.note?' '+esc(def.note):'')
  +(def.nested?' 每个频点信息元素各带一个 sWorkSta，示例取 iFreqInfoL2 的值。':'')
  +'</p></div></details></div>';
 return h;
}
function syncBitmapPanel(panel,value,sourceInput){
 var def=bitmapDef(panel.getAttribute('data-idx'),panel.getAttribute('data-field'));
 if(!def)return;
 value=value>>>0;
 panel.setAttribute('data-value',value);
 panel.querySelectorAll('.bit-chip[data-bit]').forEach(function(chip){
  var bit=parseInt(chip.getAttribute('data-bit'),10);
  var on=((value>>>bit)&1)===1;
  chip.classList.remove('unknown');
  chip.setAttribute('aria-pressed',on?'true':'false');
  var tip=chip.getAttribute('data-bit-label')+' · Bit'+bit+' · 当前 '+(on?('1 = '+def.one):('0 = '+def.zero));
  chip.setAttribute('title',tip);chip.setAttribute('aria-label',tip);
 });
 var dec=panel.querySelector('.bitmap-parse-dec'),hex=panel.querySelector('.bitmap-parse-hex'),raw=panel.querySelector('.bitmap-parse-raw');
 if(dec&&dec!==sourceInput)dec.value=value;
 if(hex&&hex!==sourceInput)hex.value='0x'+value.toString(16).toUpperCase();
 if(raw&&raw!==sourceInput)raw.value=bitmapRawString(value);
 [dec,hex,raw].forEach(function(inp){if(inp)inp.removeAttribute('aria-invalid');});
 var bin=panel.querySelector('.bitmap-parse-binary');if(bin)bin.textContent=bitmapBinary(def,value);
 var cnt=panel.querySelector('.bitmap-parse-count');if(cnt)cnt.textContent=bitmapCount(def,value)+'/'+def.bits.length;
 var err=panel.querySelector('.bitmap-parse-error');if(err)err.textContent='';
 var initial=parseInt(panel.getAttribute('data-initial'),10)||0;
 var known=panel.getAttribute('data-known')==='true';
 var state=panel.querySelector('.bitmap-parse-state');
 if(state){
  state.textContent=bitmapPanelStateText(def,known,initial,value);
  state.classList.toggle('modified',value!==initial);
 }
 var foldValue=panel.querySelector('.bitmap-fold-value');
 if(foldValue)foldValue.textContent=bitmapFoldValueText(def,value);
}
function readonlyBitmapHtml(c,idx){
 var items=[];
 c.fields.forEach(function(f){
  var def=bitmapDef(idx,f.field);
  if(def)items.push([f,def]);
 });
 if(idx===73)items.push([{name:'频点工作状态字',field:'sWorkSta'},bitmapDef(73,'sWorkSta')]);
 if(!items.length)return '';
 var obj=exampleObject(c);
 var h='<div class="bitmap-readonly"><h4>位图字段解析（可点击）</h4>';
 items.forEach(function(it){h+=readonlyBitmapPanel(it[0],it[1],obj,idx);});
 return h+'</div>';
}

/* 702 配置文件参数: structured key/value entry instead of hand-typed
   "[key[n] = val]" strings. Each section carries exactly one parameter;
   the composed string lives in the row's hidden .field-value, so packing,
   empty-field skipping and copy/send keep working unchanged. An advanced
   free-text entry stays available folded, validated before it can pack. */
var CFG702={
 'Range Gear Setting':{kind:'gear',example:'[chn_delay[1] = 123.123456]',keys:[
  {key:'chn_delay',label:'通道时延配置',nMax:5},
  {key:'power_atten',label:'衰减功率配置',nMax:5},
  {key:'out_dist',label:'递推距离配置',nMax:5}]},
 'Speed Gear Setting':{kind:'gear',example:'[sharp_speed[2] = 12.12345]',keys:[
  {key:'sharp_speed',label:'',nMax:3}]},
 'Circle Gear Setting':{kind:'kv',example:'[radius = 123.12345677777]',keys:[
  {key:'radius'},{key:'shift_dist'},{key:'shift_dir'},{key:'dir',binary:true},{key:'user_alt'}]},
 'No Fly Spot List':{kind:'nofly',example:'[116.413390, 39.91029, 200.0]+'},
 'Config':{kind:'kv',binary:true,example:'[file_cfg_sw = 1]',keys:[
  {key:'file_cfg_sw'},{key:'auto_local_sw'}]}
};
function cfg702Def(idx,field){
 return (DATA[idx]&&DATA[idx].codes.indexOf('702')>=0)?(CFG702[field]||null):null;
}
function cfgIsNum(v){return /^-?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?$/.test(v);}
function cfgKeyDef(def,key){
 var found=null;
 (def.keys||[]).forEach(function(k){if(k.key===key)found=k;});
 return found;
}
function cfgParseValue(def,value){
 var st={key:def.keys?def.keys[0].key:'',n:'1',val:'',binary:'',op:'+',
  coords:['','',''],coords2:['','','']};
 var t=String(value||'').trim(),m;
 if(!t)return st;
 if(def.kind==='gear'){
  m=t.match(/^\\[\\s*([A-Za-z_]+)\\[(\\d+)\\]\\s*=\\s*([^\\]]*)\\]$/);
  if(m&&cfgKeyDef(def,m[1])){st.key=m[1];st.n=m[2];st.val=m[3].trim();}
 }else if(def.kind==='kv'){
  m=t.match(/^\\[\\s*([A-Za-z_]+)\\s*=\\s*([^\\]]*)\\]$/);
  if(m&&cfgKeyDef(def,m[1])){
   st.key=m[1];
   if(def.binary||cfgKeyDef(def,m[1]).binary)st.binary=m[2].trim();
   else st.val=m[2].trim();
  }
 }else if(def.kind==='nofly'){
  m=t.match(/^\\[([^\\]]*)\\]([+\\-])$/)||t.match(/^\\[([^\\]]*)\\](=)\\[([^\\]]*)\\]$/);
  if(m){
   st.op=m[2];
   st.coords=m[1].split(',').map(function(s){return s.trim();});
   while(st.coords.length<3)st.coords.push('');
   if(m[3])st.coords2=m[3].split(',').map(function(s){return s.trim();});
   while(st.coords2.length<3)st.coords2.push('');
  }
 }
 return st;
}
function cfgKeyOptions(def,selected){
 return def.keys.map(function(k){
  var text=(k.label?k.label+' ':'')+'['+k.key+']'
   +((def.binary||k.binary)?'（值为 0 或 1）':'');
  return '<option value="'+esc(k.key)+'"'+(k.key===selected?' selected':'')+'>'+esc(text)+'</option>';
 }).join('');
}
function cfg702Html(def,field,value){
 var st=cfgParseValue(def,value);
 var h='<div class="cfg702"><input type="hidden" class="field-value" value="'+esc(value||'')+'">';
 if(def.kind==='gear'){
  var nMax=def.keys[0].nMax;
  h+='<label class="cfg-lab">参数键<select class="cfg-key" aria-label="'+esc(field)+' 参数键">'
   +cfgKeyOptions(def,st.key)+'</select></label>';
  h+='<div class="cfg-row"><label class="cfg-lab">档位 n（1–'+nMax+'）'
   +'<select class="cfg-n" aria-label="'+esc(field)+' 档位 n">';
  for(var n=1;n<=nMax;n++)
   h+='<option value="'+n+'"'+(String(n)===st.n?' selected':'')+'>'+n+'</option>';
  h+='</select></label>';
  h+='<label class="cfg-lab">val（double）<input type="text" inputmode="decimal" class="mono cfg-val" value="'
   +esc(st.val)+'" placeholder="空值不组包" aria-label="'+esc(field)+' val" spellcheck="false"></label></div>';
  h+='<p class="cfg-hint">换键后需重填 val。</p>';
 }else if(def.kind==='kv'){
  h+='<label class="cfg-lab">参数键<select class="cfg-key" aria-label="'+esc(field)+' 参数键">'
   +cfgKeyOptions(def,st.key)+'</select></label>';
  h+='<label class="cfg-lab cfg-val-lab">val（double）<input type="text" inputmode="decimal" class="mono cfg-val" value="'
   +esc(st.val)+'" placeholder="空值不组包" aria-label="'+esc(field)+' val" spellcheck="false"></label>';
  h+='<label class="cfg-lab cfg-binary-lab">值<select class="cfg-binary" aria-label="'+esc(field)+' 值（0 或 1）">'
   +'<option value=""'+(st.binary===''?' selected':'')+'>请选择（空值不组包）</option>'
   +'<option value="0"'+(st.binary==='0'?' selected':'')+'>0</option>'
   +'<option value="1"'+(st.binary==='1'?' selected':'')+'>1</option></select></label>';
  h+='<p class="cfg-hint"></p>';
 }else if(def.kind==='nofly'){
  h+='<label class="cfg-lab">操作<select class="cfg-op" aria-label="'+esc(field)+' 操作">'
   +'<option value="+"'+(st.op==='+'?' selected':'')+'>+ 增加该坐标</option>'
   +'<option value="-"'+(st.op==='-'?' selected':'')+'>- 删除该坐标</option>'
   +'<option value="=" '+(st.op==='='?'selected':'')+'>= 修改该坐标</option></select></label>';
  var names=['lon','lat','alt'];
  h+='<div class="cfg-coords">'+names.map(function(nm,i){
   return '<label class="cfg-lab">'+nm+'<input type="text" inputmode="decimal" class="mono cfg-coord" data-i="'+i
    +'" value="'+esc(st.coords[i]||'')+'" placeholder="空值不组包" aria-label="'+esc(field)+' '+nm+'" spellcheck="false"></label>';
  }).join('')+'</div>';
  h+='<div class="cfg-coords cfg-coords2">'+names.map(function(nm,i){
   return '<label class="cfg-lab">'+nm+'2<input type="text" inputmode="decimal" class="mono cfg-coord2" data-i="'+i
    +'" value="'+esc(st.coords2[i]||'')+'" aria-label="'+esc(field)+' '+nm+'2" spellcheck="false"></label>';
  }).join('')+'</div>';
  h+='<p class="cfg-hint">删除 / 修改须先查询当前配置文件中已有的坐标。</p>';
 }
 h+='<p class="cfg-preview mono" aria-live="polite"></p><p class="cfg-error" role="alert"></p>';
 h+='<details class="cfg-advanced"><summary>直接输字符串（高级）</summary>'
  +'<input type="text" class="mono cfg-advanced-input" placeholder="如 '+esc(def.example)
  +'" aria-label="'+esc(field)+' 直接输字符串（高级）" spellcheck="false">'
  +'<p class="cfg-hint">填了高级字符串则以它为准，校验键名、n 范围与 val 长度，不合格不进帧；清空后回到上方结构化填写，改上方控件也会清空它。</p></details>';
 return h+'</div>';
}
function cfgAdvancedError(field,def,text){
 var t=text.trim(),m,k,val;
 if(def.kind==='gear'){
  m=t.match(/^\\[\\s*([A-Za-z_]+)\\[(\\d+)\\]\\s*=\\s*([^\\]]+?)\\s*\\]$/);
  if(!m)return field+' 高级字符串格式不符，应为 [键名[n] = val]';
  k=cfgKeyDef(def,m[1]);
  if(!k)return field+' 键名 '+m[1]+' 不在原文定义内';
  if(+m[2]<1||+m[2]>k.nMax)return field+' 档位 n 应为 1–'+k.nMax;
  val=m[3].trim();
  if(val.length>15)return field+' val 有效长度最大 15 字符';
  if(!cfgIsNum(val))return field+' val 不是有效数字（double）';
  return '';
 }
 if(def.kind==='kv'){
  m=t.match(/^\\[\\s*([A-Za-z_]+)\\s*=\\s*([^\\]]+?)\\s*\\]$/);
  if(!m)return field+' 高级字符串格式不符，应为 [键名 = val]';
  k=cfgKeyDef(def,m[1]);
  if(!k)return field+' 键名 '+m[1]+' 不在原文定义内';
  val=m[2].trim();
  if(def.binary||k.binary){
   if(val!=='0'&&val!=='1')return field+' '+m[1]+' 的值只能为 0 或 1';
  }else{
   if(val.length>15)return field+' val 有效长度最大 15 字符';
   if(!cfgIsNum(val))return field+' val 不是有效数字（double）';
  }
  return '';
 }
 m=t.match(/^\\[([^\\]]+)\\]([+\\-])$/)||t.match(/^\\[([^\\]]+)\\]=\\[([^\\]]+)\\]$/);
 if(!m)return field+' 高级字符串格式不符，应为 [lon, lat, alt]+ / - 或 [lon1, lat1, alt1]=[lon2, lat2, alt2]';
 var groups=m[3]?[m[1],m[3]]:[m[1]];
 for(var g=0;g<groups.length;g++){
  var parts=groups[g].split(',').map(function(s){return s.trim();});
  if(parts.length!==3||parts.some(function(s){return !cfgIsNum(s);}))
   return field+' 坐标须为 lon、lat、alt 三个数字';
 }
 return '';
}
function cfgCompose(row,def,field){
 var adv=row.querySelector('.cfg-advanced-input');
 if(adv&&adv.value.trim()){
  var aerr=cfgAdvancedError(field,def,adv.value);
  return aerr?{value:'',error:aerr,invalid:'.cfg-advanced-input'}
   :{value:adv.value.trim(),error:'',note:'高级字符串'};
 }
 if(def.kind==='gear'||def.kind==='kv'){
  var key=row.querySelector('.cfg-key').value;
  var k=cfgKeyDef(def,key);
  if(def.binary||(k&&k.binary)){
   var bv=row.querySelector('.cfg-binary').value;
   return bv===''?{value:'',error:''}:{value:'['+key+' = '+bv+']',error:''};
  }
  var val=row.querySelector('.cfg-val').value.trim();
  if(val==='')return {value:'',error:''};
  if(!cfgIsNum(val))return {value:'',error:field+' 的 val 不是有效数字（double）',invalid:'.cfg-val'};
  var cut=val.slice(0,15);
  var note=cut!==val?'val 超过 15 字符，已截取前 15 字符':'';
  if(def.kind==='gear'){
   var n=row.querySelector('.cfg-n').value;
   return {value:'['+key+'['+n+'] = '+cut+']',error:'',note:note};
  }
  return {value:'['+key+' = '+cut+']',error:'',note:note};
 }
 var op=row.querySelector('.cfg-op').value;
 var coords=[].map.call(row.querySelectorAll('.cfg-coord'),function(i){return i.value.trim();});
 var coords2=[].map.call(row.querySelectorAll('.cfg-coord2'),function(i){return i.value.trim();});
 var all=op==='='?coords.concat(coords2):coords;
 if(all.every(function(s){return s==='';}))return {value:'',error:''};
 if(all.some(function(s){return s==='';}))
  return {value:'',error:field+(op==='='?' 修改坐标需填齐 lon、lat、alt 与 lon2、lat2、alt2':' 需填齐 lon、lat、alt')};
 if(all.some(function(s){return !cfgIsNum(s);}))
  return {value:'',error:field+' 坐标不是有效数字'};
 return {value:'['+coords.join(', ')+']'+(op==='='?'=['+coords2.join(', ')+']':op),error:''};
}
function syncCfgRow(row){
 var field=row.getAttribute('data-field');
 var def=CFG702[field];
 if(!def||!row.querySelector('.cfg702'))return;
 if(def.kind==='kv'){
  var k=cfgKeyDef(def,row.querySelector('.cfg-key').value);
  var binary=!!(def.binary||(k&&k.binary));
  row.querySelector('.cfg-val-lab').classList.toggle('hidden',binary);
  row.querySelector('.cfg-binary-lab').classList.toggle('hidden',!binary);
  row.querySelector('.cfg-hint').textContent=binary
   ?'值只能为 0 或 1；换键后需重选值。'
   :'换键后需重填 val。';
 }
 if(def.kind==='nofly'){
  row.querySelector('.cfg-coords2').classList.toggle('hidden',
   row.querySelector('.cfg-op').value!=='=');
 }
 var r=cfgCompose(row,def,field);
 row.querySelector('.field-value').value=r.value;
 row.setAttribute('data-cfg-error',r.error||'');
 row.querySelectorAll('.cfg-val,.cfg-binary,.cfg-advanced-input').forEach(function(i){
  i.removeAttribute('aria-invalid');
 });
 if(r.invalid){
  var bad=row.querySelector(r.invalid);
  if(bad)bad.setAttribute('aria-invalid','true');
 }
 row.querySelector('.cfg-preview').textContent=r.error?''
  :(r.value?'拼出：'+r.value+(r.note?'（'+r.note+'）':''):'空值不组包，填值后加入');
 row.querySelector('.cfg-error').textContent=r.error||'';
}
function applyCfgValue(row,value){
 var def=CFG702[row.getAttribute('data-field')];
 if(!def)return;
 var st=cfgParseValue(def,value);
 var adv=row.querySelector('.cfg-advanced-input');
 if(adv)adv.value='';
 if(def.kind==='gear'||def.kind==='kv'){
  row.querySelector('.cfg-key').value=st.key;
  var valEl=row.querySelector('.cfg-val');if(valEl)valEl.value=st.val;
  var binEl=row.querySelector('.cfg-binary');if(binEl)binEl.value=st.binary;
  if(def.kind==='gear')row.querySelector('.cfg-n').value=st.n;
 }else if(def.kind==='nofly'){
  row.querySelector('.cfg-op').value=st.op;
  row.querySelectorAll('.cfg-coord').forEach(function(i,idx){i.value=st.coords[idx]||'';});
  row.querySelectorAll('.cfg-coord2').forEach(function(i,idx){i.value=st.coords2[idx]||'';});
 }
 syncCfgRow(row);
}

function builderHtml(c,idx){
 var ex=c.examples[0]||'',code=c.codes[0],body='{}',src='原文示例';
 if(ex){var m=ex.match(/^FF\\d{4}(\\d{3})([\\s\\S]*)$/);if(m){code=m[1];body=m[2];}}
 else if(GEN_EXAMPLES[idx]){code=GEN_EXAMPLES[idx].code;body=GEN_EXAMPLES[idx].body;src='原文无示例，按字段表生成，数值须替换为真实数据';}
 var realMap=realEphemeris(idx);
 var realFirst=realMap?realMap[Object.keys(realMap)[0]]:null;
 if(realFirst)src='示例为真实星历数据';
 var parsed={};
 try{parsed=JSON.parse(body);}catch(e){parsed={};}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))parsed={};
 var raw=rawLiterals(body);
 var fields=c.fields.slice();
 Object.keys(parsed).forEach(function(k){
  if(!fields.some(function(f){return f.field===k;}))
   fields.push({name:k,field:k,type:(typeof parsed[k]==='string'?'string':'number'),remark:''});
 });
 /* real ephemeris: pack in the real frame's field order so the default
    frame matches it character for character (606 Idot precedes IODE/AODO) */
 if(realFirst){
  var order=Object.keys(parsed);
  fields.sort(function(a,b){
   var ia=order.indexOf(a.field),ib=order.indexOf(b.field);
   return (ia<0?order.length:ia)-(ib<0?order.length:ib);
  });
 }
 var selected=[],values={};
 fields.forEach(function(f){
  var has=Object.prototype.hasOwnProperty.call(parsed,f.field);
  if(has)selected.push(f.field);
  var opts=enumOptions(f);
  values[f.field]=has
   ?(typeof parsed[f.field]==='string'?parsed[f.field]:(raw[f.field]||JSON.stringify(parsed[f.field])))
   :(opts?opts[0].value:defaultFieldValue(f.type));
 });
 /* 702: each section carries one parameter; default to the first example
    plus save=1 so the setting persists, empty sections stay unselected */
 if(c.codes.indexOf('702')>=0&&selected.indexOf('save')<0)selected.push('save');
 BUILDERS[idx]={code:code,selected:selected,values:values};
 var h='<div class="builder" data-builder="'+idx+'">';
 var headNotes=(realMap&&Object.keys(realMap).length>1?'切换 iType 载入对应真实示例默认值':'')
  +(c.codes.indexOf('702')>=0?'702 各节选键填值自动拼字符串，每节只填一个参数':'');
 h+='<div class="builder-head"><b>示例与组包</b>'
  +(realFirst?'<span class="tag real-eph-label">'+esc(realFirst.label)+'</span>':'<span class="src">'+esc(src)+'</span>')
  +(headNotes?'<span class="src">'+esc(headNotes)+'</span>':'')+'</div>';
 if(fields.length){
  h+='<div class="field-list">';
  fields.forEach(function(f){
   var on=selected.indexOf(f.field)>=0;
   var def=bitmapDef(idx,f.field);
   var cfgDef=cfg702Def(idx,f.field);
   h+='<div class="field-row'+(def?' bitmap-row':'')+(cfgDef?' cfg-row702':'')+(on?'':' hidden')+'" data-field="'+esc(f.field)+'" data-type="'+esc(String(f.type||'').toLowerCase())+'">';
   h+='<button type="button" class="field-remove" aria-label="取消选择字段 '+esc(f.field)+'" title="取消选择">×</button>';
   h+='<div class="field-label"><b class="mono">'+esc(f.field)+'</b><span>'+esc(f.name)+' · '+esc(f.type)+'</span>'
    +(def&&def.tag?'<span class="tag bitmap-tag">'+esc(def.tag)+'</span>':'')+'</div>';
   var opts=enumOptions(f);
   if(cfgDef){
    h+=cfg702Html(cfgDef,f.field,values[f.field]);
   }else if(def){
    h+=bitmapEditableHtml(def,values[f.field],f.field,f.name);
   }else if(opts){
    h+='<select class="field-value" aria-label="'+esc(f.field)+' 的值（选择）">';
    var known=false;
    opts.forEach(function(o){
     if(o.value===String(values[f.field]))known=true;
     h+='<option value="'+esc(o.value)+'"'+(o.value===String(values[f.field])?' selected':'')+'>'+esc(o.value)+'：'+esc(o.label)+'</option>';
    });
    if(!known)h+='<option value="'+esc(values[f.field])+'" selected>'+esc(values[f.field])+'：原文示例值（备注未列）</option>';
    h+='</select>';
   }else{
    h+='<input type="text" class="mono field-value" value="'+esc(values[f.field])+'" aria-label="'+esc(f.field)+' 的值" spellcheck="false"'
     +(String(f.type||'').toLowerCase()==='string'?' placeholder="空值不组包，填值后加入"':'')+'>';
   }
   h+='</div>';
  });
  h+='</div>';
  var unselected=fields.length-selected.length;
  var chips='<div class="field-chips">';
  fields.forEach(function(f){
   var on=selected.indexOf(f.field)>=0;
   chips+='<button type="button" class="field-chip mono'+(on?' hidden':'')+'" data-field="'+esc(f.field)+'" title="'+esc(f.name+' · '+f.type)+'">+ '+esc(f.field)+'</button>';
  });
  chips+='</div>';
  if(fields.length>8){
   h+='<details class="field-add'+(unselected?'':' hidden')+'"><summary class="field-add-label">添加字段（未选 '+unselected+'）</summary>'+chips+'</details>';
  }else{
   h+='<div class="field-add'+(unselected?'':' hidden')+'"><span class="field-add-label">添加字段（未选 '+unselected+'）</span>'+chips+'</div>';
  }
  h+='<div class="field-actions"><button type="button" class="copy-btn field-all">全选字段</button><button type="button" class="copy-btn field-clear">清空字段</button><button type="button" class="copy-btn builder-reset">恢复示例</button><span class="count field-count">已选 '+selected.length+' / '+fields.length+' 字段</span></div>';
 }else{
  h+='<div class="field-actions"><button type="button" class="copy-btn builder-reset">恢复示例</button></div>';
 }
 h+='<div class="builder-row">';
 if(c.codes.length>1){
  h+='<label for="builder-'+idx+'-code"><b>命令编号</b></label><select id="builder-'+idx+'-code" class="builder-code mono">';
  c.codes.forEach(function(cd){h+='<option value="'+esc(cd)+'"'+(cd===code?' selected':'')+'>'+esc(cd)+'</option>';});
  h+='</select>';
 }else{
  h+='<span class="tag mono">'+esc(code)+'</span>';
 }
 h+='<label for="builder-'+idx+'-lang"><b>调用语言</b></label><select id="builder-'+idx+'-lang" class="builder-lang">';
 LANGS.forEach(function(l){h+='<option value="'+l[0]+'"'+(l[0]===currentLang?' selected':'')+'>'+esc(l[1])+'</option>';});
 h+='</select>';
 h+='<button type="button" class="copy-btn builder-copy-frame">复制帧</button><button type="button" class="copy-btn builder-copy-code">复制调用代码</button></div>';
 h+='<details class="example-fold builder-frame-fold" open><summary class="example-fold-head">'
  +'<span class="example-fold-title">组包帧 · <span class="builder-fold-code mono">'+esc(code)+'</span></span>'
  +'<span class="example-fold-meta builder-fold-bytes"></span>'
  +'<button type="button" class="copy-btn builder-fold-copy" data-copy="">复制</button></summary>'
  +'<div class="output mono builder-out" aria-live="polite"></div></details>';
 h+='<details class="example-fold builder-code-fold" open><summary class="example-fold-head">'
  +'<span class="example-fold-title">调用代码 · <span class="builder-fold-lang"></span></span>'
  +'<span class="example-fold-meta builder-code-bytes"></span>'
  +'<button type="button" class="copy-btn builder-code-copy" data-copy="">复制</button></summary>'
  +'<div class="output mono builder-code-out" aria-live="polite"></div></details>'
  +'<div class="msg builder-msg"></div>';
 h+=realExamplesHtml(idx);
 h+=feedbackExampleHtml(idx,code);
 if(!realMap&&c.examples.length>1){
  h+='<details class="longex"><summary>原文其余示例（'+(c.examples.length-1)+'）</summary>';
  c.examples.slice(1).forEach(function(e,n){
   h+='<div class="example"><div class="example-head"><span>示例报文 '+(n+2)+'</span><button type="button" class="copy-btn" data-copy="'+esc(e)+'">复制</button></div><div class="output mono">'+esc(e)+'</div></div>';
  });
  h+='</details>';
 }
 return h+'</div>';
}
function commandExtra(c,idx){return isDownlink(c)?builderHtml(c,idx):(examplesHtml(c)+readonlyBitmapHtml(c,idx));}
function pyLiteral(v){
 if(v===null)return 'None';
 if(v===true)return 'True';
 if(v===false)return 'False';
 if(Array.isArray(v))return '['+v.map(pyLiteral).join(', ')+']';
 if(typeof v==='object')return '{'+Object.keys(v).map(function(k){return JSON.stringify(k)+': '+pyLiteral(v[k]);}).join(', ')+'}';
 return JSON.stringify(v);
}
function updateBuilder(box){
 var idx=box.getAttribute('data-builder');
 var card=box.closest?box.closest('article,details.opt'):null;
 var sel=box.querySelector('.builder-code');
 var code=sel?sel.value:BUILDERS[idx].code;
 var langSel=box.querySelector('.builder-lang');
 var lang=langSel?langSel.value:currentLang;
 var out=box.querySelector('.builder-out'),codeOut=box.querySelector('.builder-code-out'),msg=box.querySelector('.builder-msg');
 var fbBox=box.querySelector('.feedback-example');
 if(fbBox){
  try{
   var fbMap=JSON.parse(fbBox.getAttribute('data-fb-map')||'{}'),fbCode=fbMap[code];
   if(fbCode){
    var fbBody=fbBox.getAttribute('data-fb-body')||'{}';
    var fbFrame='FF'+String(byteLen(fbBody)).padStart(4,'0')+fbCode+fbBody;
    var fbOut=fbBox.querySelector('.fb-out');if(fbOut)fbOut.textContent=fbFrame;
    var fbCopy=fbBox.querySelector('[data-copy]');if(fbCopy)fbCopy.setAttribute('data-copy',fbFrame);
    var fbLabel=fbBox.querySelector('.fb-label');
    if(fbLabel)fbLabel.textContent='反馈报文（'+fbCode+'）'+(fbBox.getAttribute('data-fb-suffix')||'');
    var fbBytes=fbBox.querySelector('.fb-bytes');
    if(fbBytes)fbBytes.textContent=byteLen(fbFrame)+' 字节';
   }
  }catch(e){}
 }
 var rows=box.querySelectorAll('.field-row');
 rows.forEach(function(row){
  var def=bitmapDef(idx,row.getAttribute('data-field'));
  if(def)syncBitmapRow(row,def);
  syncCfgRow(row);
 });
 var parts=[],parsed={},errors=[],selectedCount=0,packedCount=0,skippedEmpty=[];
 rows.forEach(function(row){
  var field=row.getAttribute('data-field'),type=row.getAttribute('data-type');
  var input=row.querySelector('.field-value');
  input.removeAttribute('aria-invalid');
  if(row.classList.contains('hidden'))return;
  selectedCount++;
  var cfgError=row.getAttribute('data-cfg-error');
  if(cfgError){errors.push(cfgError);return;}
  if(input.value.trim()===''){skippedEmpty.push(field);return;}
  if(type==='string'){
   parsed[field]=input.value;
   parts.push(JSON.stringify(field)+':'+JSON.stringify(input.value));
   packedCount++;
   return;
  }
  var v=input.value.trim();
  if(!/^-?(0|[1-9]\\d*)(\\.\\d+)?([eE][+-]?\\d+)?$/.test(v)){
   errors.push(field+' 的值不是有效数字');input.setAttribute('aria-invalid','true');return;
  }
  /* 607 real frame carries tb as 65700.0 although the table types it int */
  if((type==='int'||type==='byte'||type==='char')&&!/^-?\\d+$/.test(v)
   &&!(idx==='7'&&field==='tb'&&/^-?\\d+\\.0+$/.test(v))){
   errors.push(field+' 应为整数');input.setAttribute('aria-invalid','true');return;
  }
  var def=bitmapDef(idx,field);
  if(def&&(Number(v)<0||(((Number(v)>>>0)&~bitmapMask(def))!==0))){
   errors.push(field+' 超出原文位定义（最高 Bit'+bitmapMaxBit(def)+'）');
   input.setAttribute('aria-invalid','true');return;
  }
  parsed[field]=Number(v);
  parts.push(JSON.stringify(field)+':'+v);
  packedCount++;
 });
 var selectedSet={};
 rows.forEach(function(row){
  if(!row.classList.contains('hidden'))selectedSet[row.getAttribute('data-field')]=true;
 });
 box.querySelectorAll('.field-chip').forEach(function(chip){
  chip.classList.toggle('hidden',!!selectedSet[chip.getAttribute('data-field')]);
 });
 var addBox=box.querySelector('.field-add');
 if(addBox){
  var unselected=rows.length-selectedCount;
  addBox.classList.toggle('hidden',unselected===0);
  var addLabel=addBox.querySelector('.field-add-label');
  if(addLabel)addLabel.textContent='添加字段（未选 '+unselected+'）';
 }
 var countEl=box.querySelector('.field-count');
 if(countEl)countEl.textContent='已选 '+selectedCount+' / '+rows.length+' 字段';
 function syncBuilderFolds(frameText,codeText){
  var fc=box.querySelector('.builder-fold-code');if(fc)fc.textContent=code;
  var fb2=box.querySelector('.builder-fold-bytes');
  if(fb2)fb2.textContent=frameText?byteLen(frameText)+' 字节':'';
  var fcopy=box.querySelector('.builder-fold-copy');
  if(fcopy)fcopy.setAttribute('data-copy',frameText||'');
  var fl=box.querySelector('.builder-fold-lang');
  if(fl)fl.textContent=langSel&&langSel.selectedIndex>=0?langSel.options[langSel.selectedIndex].text:'';
  var cb=box.querySelector('.builder-code-bytes');
  if(cb)cb.textContent=codeText?byteLen(codeText)+' 字节':'';
  var ccopy=box.querySelector('.builder-code-copy');
  if(ccopy)ccopy.setAttribute('data-copy',codeText||'');
 }
 function fail(text){
  out.textContent='';codeOut.textContent='';
  syncBuilderFolds('','');
  syncRealExamples(box,idx,null);
  syncNoteFrame(card,idx,null);
  box.removeAttribute('data-frame');box.removeAttribute('data-code');
  msg.className='msg builder-msg bad';msg.textContent=text;
 }
 if(errors.length){fail(errors.join('；')+'。');return;}
 var body='{'+parts.join(',')+'}';
 var len=byteLen(body);
 if(len>9999){fail('协议体 '+len+' 字节，超过 4 位长度字段上限 9999。');return;}
 var frame='FF'+String(len).padStart(4,'0')+code+body;
 out.textContent=frame;out.classList.remove('hidden');
 /* dedupe display, one rule everywhere (all 79 commands): an example
    frame identical to the current packed frame is shown once, in the
    builder; the other copy (note / real-example block) keeps only a
    pointer or is emptied, with no full frame left in its DOM. Editing
    fields restores the original frame there, editing back to the
    default returns to the pointer */
 syncRealExamples(box,idx,frame);
 syncNoteFrame(card,idx,frame);
 codeOut.textContent=callCode(lang,code,body,parsed);
 syncBuilderFolds(frame,codeOut.textContent);
 box.setAttribute('data-frame',frame);
 box.setAttribute('data-code',codeOut.textContent);
 msg.className='msg builder-msg '+(len>1200?'bad':'ok');
 msg.textContent='实际组包 '+packedCount+' 个字段，协议体 '+len+' 字节，整帧 '+byteLen(frame)+' 字节。'
  +(skippedEmpty.length?'空字段不组包：'+skippedEmpty.join('、')+'（填值后自动加入）。':'')
  +(packedCount===0?'发送空 JSON 体 {}。':'')
  +(len>1200?'超过 1200 字节，按协议须拆包发送。':'');
}
/* core */
(function(){
 var html='';
 CORE.forEach(function(idx){
  var c=DATA[idx],m=CORE_META[idx]||{};
  html+='<article class="cmd" id="'+cmdId(c,idx)+'" data-search="'+esc(searchText(c,idx))+'">';
  html+='<div class="cmd-head"><span class="cmd-code mono">'+esc(c.codes.join(' / '))+'</span><h3>'+esc(c.title)+'</h3>';
  if(m.scope)html+='<span class="tag scope">'+esc(m.scope)+'</span>';
  html+='<span class="tag">'+esc(c.dir)+'</span>'+linkBadge(idx)
   +'<button type="button" class="head-toggle" aria-expanded="false" aria-controls="fields-'+idx+'" aria-label="展开或收起 '+esc(c.codes.join(' / '))+' 字段表" title="展开 / 收起字段表"><span aria-hidden="true">▸</span></button></div>';
  if(m.use)html+='<p class="use">'+esc(m.use)+'</p>';
  if(m.key)html+='<p class="key">'+esc(m.key)+'</p>';
  html+=linkNote(idx);
  html+=fieldsDetailsHtml(c,idx);
  html+=commandExtra(c,idx)+'</article>';
 });
 document.getElementById('core-list').innerHTML=html;
})();
/* optional */
(function(){
 var html='';
 GROUPS.forEach(function(g){
  html+='<div class="group"><h3>'+esc(g[0])+'（'+g[2].length+'）</h3><p class="group-desc">'+esc(g[1])+'</p>';
  g[2].forEach(function(idx){
   var c=DATA[idx];
   html+='<details class="opt" id="'+cmdId(c,idx)+'" data-search="'+esc(searchText(c,idx))+'">';
   html+='<summary><span class="code mono">'+esc(c.codes.join(' / '))+'</span><span class="ttl">'+esc(c.title.replace(/，命令反馈$/,''))+'</span>'+linkBadge(idx)+(realEphemeris(idx)?'<span class="tag">示例为真实星历数据</span>':'')+'<span class="meta">'+esc(c.catlabel)+' · '+esc(c.dir)+'</span></summary>';
   html+='<div class="opt-body">'+linkNote(idx);
   var applText=String(c.appl||'').replace(new RegExp('^'+c.codes[0]+'-'),'');
   if(applText&&applText!==c.codes[0])html+='<p class="appl">'+esc(applText)+'</p>';
   html+=fieldsDetailsHtml(c,idx)+commandExtra(c,idx);
   html+='</div></details>';
  });
  html+='</div>';
 });
 document.getElementById('opt-list').innerHTML=html;
})();
/* copy */
function copyText(txt,b){
 function done(){var o=b.textContent;b.textContent='已复制';setTimeout(function(){b.textContent=o;},1400);}
 function fallback(){var ta=document.createElement('textarea');ta.value=txt;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');done();}catch(e){}ta.remove();}
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(txt).then(done,function(){fallback();});}
 else fallback();
}
document.addEventListener('click',function(ev){
 var b=ev.target.closest('[data-copy]');if(!b)return;
 ev.preventDefault();
 copyText(b.getAttribute('data-copy'),b);
});
/* feedback/query badge: jump to linked entry without toggling source card */
document.addEventListener('click',function(ev){
 var a=ev.target.closest?ev.target.closest('.fb-badge'):null;
 if(!a)return;
 ev.preventDefault();ev.stopPropagation();
 var id=a.getAttribute('href').slice(1);
 if(location.hash==='#'+id)openHashTarget();else location.hash=id;
});
/* field table fold: core card title row toggles it; long-remark button expands chips.
   Fold state lives only in the open page (no storage), refresh returns to collapsed. */
document.addEventListener('click',function(ev){
 var rt=ev.target.closest?ev.target.closest('.remark-toggle'):null;
 if(rt){
  var box=rt.closest('.remark-long');
  var expanded=box.classList.toggle('expanded');
  rt.setAttribute('aria-expanded',expanded?'true':'false');
  rt.textContent=expanded?'收起备注':rt.getAttribute('data-expand-label');
  return;
 }
 var head=ev.target.closest?ev.target.closest('#core-list .cmd-head'):null;
 if(!head||ev.target.closest('a'))return;
 var card=head.closest('.cmd');
 var det=card?card.querySelector('details.fields'):null;
 if(det)det.open=!det.open;
});
document.addEventListener('toggle',function(ev){
 var det=ev.target;
 if(!det.classList||!det.classList.contains('fields'))return;
 var card=det.closest?det.closest('.cmd'):null;
 if(!card)return;
 card.classList.toggle('fields-open',det.open);
 var btn=card.querySelector('.head-toggle');
 if(btn)btn.setAttribute('aria-expanded',det.open?'true':'false');
},true);
/* builder wiring: field selection, live rebuild, language sync, copy frame / call code, reset */
function setLang(lang){
 currentLang=lang;
 document.querySelectorAll('.builder-lang,#lang-global').forEach(function(s){s.value=lang;});
 var helper=document.getElementById('helper-out');
 if(helper)helper.textContent=langHelper(lang);
 document.querySelectorAll('[data-builder]').forEach(updateBuilder);
}
document.querySelectorAll('[data-builder]').forEach(updateBuilder);
document.addEventListener('input',function(ev){
 var panel=ev.target.closest?ev.target.closest('[data-bitmap-panel]'):null;
 if(panel&&(ev.target.classList.contains('bitmap-parse-dec')||ev.target.classList.contains('bitmap-parse-hex')||ev.target.classList.contains('bitmap-parse-raw'))){
  var def=bitmapDef(panel.getAttribute('data-idx'),panel.getAttribute('data-field'));
  var err=panel.querySelector('.bitmap-parse-error');
  var rawText=ev.target.value.trim(),value=null,msg='';
  if(ev.target.classList.contains('bitmap-parse-raw')){
   if(/^[01]{8}$/.test(rawText))value=parseInt(rawText,2);
   else msg='原始值须为 8 位 01 字符串（B7 在最左）。';
  }else if(ev.target.classList.contains('bitmap-parse-hex')){
   if(/^(0[xX])?[0-9a-fA-F]+$/.test(rawText))value=parseInt(rawText.replace(/^0[xX]/,''),16);
   else msg='请输入十六进制值，如 0x7FFFFF。';
  }else{
   if(/^\\d+$/.test(rawText))value=parseInt(rawText,10);
   else msg='请输入十进制值。';
  }
  if(value!==null&&(value>4294967295||(((value>>>0)&~bitmapMask(def))!==0))){
   msg='超出原文位定义：最高 Bit'+bitmapMaxBit(def)+(def.note?'；'+def.note:'');
   value=null;
  }
  if(value===null){
   ev.target.setAttribute('aria-invalid','true');
   if(err)err.textContent=msg;
  }else{
   syncBitmapPanel(panel,value,ev.target);
  }
  return;
 }
 var box=ev.target.closest?ev.target.closest('[data-builder]'):null;
 if(box&&(ev.target.classList.contains('field-value')||ev.target.closest('.cfg702'))){
  cfgControlTouched(ev.target);
  maybeApplyRealExample(box,ev.target);
  updateBuilder(box);
 }
});
function cfgControlTouched(target){
 var row=target.closest?target.closest('.field-row'):null;
 if(!row||!row.querySelector('.cfg702'))return;
 if(target.classList.contains('cfg-advanced-input'))return;
 var adv=row.querySelector('.cfg-advanced-input');
 if(adv)adv.value='';
 if(target.classList.contains('cfg-key')){
  var v=row.querySelector('.cfg-val');if(v)v.value='';
  var b=row.querySelector('.cfg-binary');if(b)b.value='';
 }
}
document.addEventListener('change',function(ev){
 if(ev.target.classList.contains('builder-lang')||ev.target.id==='lang-global'){
  setLang(ev.target.value);return;
 }
 var box=ev.target.closest?ev.target.closest('[data-builder]'):null;
 if(box&&(ev.target.classList.contains('builder-code')||ev.target.classList.contains('field-value')||ev.target.closest('.cfg702'))){
  cfgControlTouched(ev.target);
  maybeApplyRealExample(box,ev.target);
  updateBuilder(box);
 }
});
document.addEventListener('click',function(ev){
 var btn=ev.target.closest?ev.target.closest('#helper-copy,.builder-copy-frame,.builder-copy-code,.builder-reset,.field-remove,.field-chip,.field-all,.field-clear,.bit-chip[data-bit],.bitmap-preset,.bitmap-parse-preset'):null;
 if(!btn)return;
 if(btn.id==='helper-copy'){copyText(langHelper(currentLang),btn);return;}
 var panel=btn.closest('[data-bitmap-panel]');
 if(panel){
  var pdef=bitmapDef(panel.getAttribute('data-idx'),panel.getAttribute('data-field'));
  var pcur=parseInt(panel.getAttribute('data-value'),10)||0;
  if(btn.classList.contains('bit-chip')){
   pcur=(pcur^(1<<parseInt(btn.getAttribute('data-bit'),10)))>>>0;
  }else{
   var ppreset=btn.getAttribute('data-parse-preset');
   var pband=bandPreset(ppreset);
   pcur=ppreset==='all'?bitmapMask(pdef)
    :(ppreset==='basic'?15
    :(ppreset==='restore'?(parseInt(panel.getAttribute('data-initial'),10)||0)
    :(pband?bandPresetValue(pdef,pband):0)));
  }
  syncBitmapPanel(panel,pcur);
  return;
 }
 var box=btn.closest('[data-builder]');if(!box)return;
 var idx=box.getAttribute('data-builder');
 if(btn.classList.contains('bit-chip')||btn.classList.contains('bitmap-preset')){
  var row=btn.closest('.field-row');
  var def=bitmapDef(idx,row.getAttribute('data-field'));
  var input=row.querySelector('.field-value');
  var cur=/^-?\\d+$/.test(input.value.trim())?parseInt(input.value,10):0;
  if(btn.classList.contains('bit-chip')){
   cur=(cur^(1<<parseInt(btn.getAttribute('data-bit'),10)))>>>0;
  }else{
   var preset=btn.getAttribute('data-bitmap-preset');
   var band=bandPreset(preset);
   cur=preset==='all'?bitmapMask(def):(preset==='basic'?15:(band?bandPresetValue(def,band):0));
  }
  input.value=cur;
  updateBuilder(box);
  return;
 }
 if(btn.classList.contains('builder-copy-frame')||btn.classList.contains('builder-copy-code')){
  var txt=btn.classList.contains('builder-copy-frame')?box.getAttribute('data-frame'):box.getAttribute('data-code');
  if(txt)copyText(txt,btn);
  return;
 }
 var rows=box.querySelectorAll('.field-row');
 if(btn.classList.contains('builder-reset')){
  /* real ephemeris: restore the current iType's real frame */
  var typeRow=null;
  rows.forEach(function(row){if(row.getAttribute('data-field')==='iType')typeRow=row;});
  var restored=typeRow?applyRealExample(box,idx,typeRow.querySelector('.field-value').value):false;
  if(!restored)rows.forEach(function(row){
   var field=row.getAttribute('data-field');
   row.classList.toggle('hidden',BUILDERS[idx].selected.indexOf(field)<0);
   row.querySelector('.field-value').value=BUILDERS[idx].values[field];
   if(row.querySelector('.cfg702'))applyCfgValue(row,BUILDERS[idx].values[field]);
  });
  var sel=box.querySelector('.builder-code');if(sel)sel.value=BUILDERS[idx].code;
 }else if(btn.classList.contains('field-all')){
  rows.forEach(function(row){row.classList.remove('hidden');});
 }else if(btn.classList.contains('field-clear')){
  rows.forEach(function(row){row.classList.add('hidden');});
 }else if(btn.classList.contains('field-remove')){
  btn.closest('.field-row').classList.add('hidden');
 }else if(btn.classList.contains('field-chip')){
  var target=btn.getAttribute('data-field');
  rows.forEach(function(row){
   if(row.getAttribute('data-field')===target)row.classList.remove('hidden');
  });
 }
 updateBuilder(box);
});

/* Download the whole protocol as Markdown, generated live from the same
   DATA / page sections the reader sees (no stale static copy). Commands
   are sorted by command number; a note frame that duplicates the example
   below becomes a pointer, so each frame appears once per command. */
function mdCell(s){
 /* 表格单元格只能占一行：多行备注用「；」连接，不用 <br>（部分查看器
    不认行内 HTML，会把单元格拆散）；| 转义、< 写成 &lt; 防被当标签。 */
 var lines=String(s==null?'':s).split(/\\r?\\n/).map(function(x){return x.trim();}).filter(Boolean);
 var out='';
 lines.forEach(function(line){
  if(!out)out=line;
  else out+=(/[；;：:，。、]$/.test(out)?'':'；')+line;
 });
 return out.replace(/\\|/g,'\\\\|').replace(/</g,'&lt;').replace(/[ \\t]+/g,' ').trim();
}
function mdInline(node){
 var out='';
 node.childNodes.forEach(function(n){
  if(n.nodeType===3){out+=n.textContent;return;}
  if(n.nodeType!==1)return;
  var tag=n.tagName.toLowerCase();
  if(tag==='button'||tag==='select'||tag==='input'||tag==='textarea')return;
  if(n.getAttribute&&n.getAttribute('data-md-text')){out+=n.getAttribute('data-md-text');return;}
  if(tag==='br'){out+=' ';return;}
  if(tag==='code'){out+='\`'+n.textContent.trim()+'\`';return;}
  if(tag==='img'){out+='[图：'+(n.getAttribute('alt')||'')+']';return;}
  var inner=mdInline(n);
  if(tag==='b'||tag==='strong')out+='**'+inner.trim()+'**';
  else out+=inner;
 });
 return out.replace(/[ \\t]+/g,' ');
}
function mdTable(table){
 var rows=[];
 table.querySelectorAll('tr').forEach(function(tr){
  var cells=[];
  tr.querySelectorAll('th,td').forEach(function(td){cells.push(mdCell(mdInline(td)));});
  if(cells.length)rows.push(cells);
 });
 if(!rows.length)return '';
 var width=Math.max.apply(null,rows.map(function(r){return r.length;}));
 rows.forEach(function(r){while(r.length<width)r.push('');});
 var out='| '+rows[0].join(' | ')+' |\\n| '+rows[0].map(function(){return '---';}).join(' | ')+' |\\n';
 rows.slice(1).forEach(function(r){out+='| '+r.join(' | ')+' |\\n';});
 return out+'\\n';
}
function mdBlock(node){
 var out='';
 node.childNodes.forEach(function(n){
  if(n.nodeType===3){
   var txt=n.textContent.trim();
   if(txt)out+=txt+'\\n\\n';
   return;
  }
  if(n.nodeType!==1)return;
  var tag=n.tagName.toLowerCase(),cls=n.className||'';
  if(tag==='button'||tag==='select'||tag==='input'||tag==='textarea')return;
  if(/lang-row|btnrow|bar-row|search/.test(cls)||(n.getAttribute&&n.getAttribute('data-md-exclude')!==null))return;
  if(tag==='h2'||tag==='summary')out+='## '+mdInline(n).trim()+'\\n\\n';
  else if(tag==='h3')out+='### '+mdInline(n).trim()+'\\n\\n';
  else if(tag==='h4')out+='#### '+mdInline(n).trim()+'\\n\\n';
  else if(tag==='h5')out+='##### '+mdInline(n).trim()+'\\n\\n';
  else if(tag==='h6')out+='###### '+mdInline(n).trim()+'\\n\\n';
  else if(/(^|\\s)frame(\\s|$)/.test(cls)){
   /* 帧格式图示（FF / 长度 / 命令编号 / 协议体四格）：写成一张表，
      不能逐格递归成段落，否则查看器里每格各占一行、间距散开。 */
   var heads=[],descs=[];
   n.childNodes.forEach(function(ch){
    if(ch.nodeType!==1)return;
    var b=ch.querySelector('b'),sp=ch.querySelector('span');
    heads.push(mdCell(b?mdInline(b).trim():mdInline(ch).trim()));
    descs.push(mdCell(sp?mdInline(sp).trim():''));
   });
   if(heads.length){
    out+='| '+heads.join(' | ')+' |\\n| '+heads.map(function(){return '---';}).join(' | ')+' |\\n';
    out+='| '+descs.join(' | ')+' |\\n\\n';
   }
  }
  else if(/(^|\\s)(warn|callout)(\\s|$)/.test(cls)){
   var wtext=mdInline(n).trim();
   if(wtext)out+=wtext+'\\n\\n';
  }
  else if(tag==='table')out+=mdTable(n);
  else if(tag==='ul'||tag==='ol'){
   var i=0;
   n.querySelectorAll(':scope > li').forEach(function(li){
    i++;out+=(tag==='ol'?i+'. ':'- ')+mdInline(li).trim()+'\\n';
   });
   out+='\\n';
  }
  else if(tag==='dl'){
   var term='';
   n.querySelectorAll(':scope > dt, :scope > dd').forEach(function(el){
    if(el.tagName.toLowerCase()==='dt')term=mdInline(el).trim();
    else out+='- **'+term+'**：'+mdInline(el).trim()+'\\n';
   });
   out+='\\n';
  }
  else if(tag==='details'){
   var summary=n.querySelector(':scope > summary');
   if(summary)out+='## '+mdInline(summary).trim()+'\\n\\n';
   n.childNodes.forEach(function(ch){
    if(ch!==summary)out+=mdBlock({childNodes:[ch]});
   });
  }
  else if(tag==='pre'||/(^|\\s)output(\\s|$)/.test(cls)){
   out+='\`\`\`\\n'+n.textContent.trim()+'\\n\`\`\`\\n\\n';
  }
  else if(tag==='p'||tag==='figcaption'){
   var text=mdInline(n).trim();
   if(text)out+=text+'\\n\\n';
  }
  else if(tag==='figure'){
   var img=n.querySelector('img');
   if(img)out+='[流程图：'+(img.getAttribute('alt')||'')+']\\n\\n';
   var cap=n.querySelector('figcaption');
   if(cap&&!/点击图片放大/.test(cap.textContent))out+=mdInline(cap).trim()+'\\n\\n';
  }
  else out+=mdBlock(n);
 });
 return out;
}
function mdSection(id){
 var el=document.getElementById(id);
 return el?mdBlock(el):'';
}
function mdNoteText(c){
 var note=String(c.note||'').trim();
 if(!note)return '';
 (c.examples||[]).forEach(function(e){note=note.split(e).join('（示例帧见下方）');});
 var lines=[],lastPointer=false;
 note.split('\\n').forEach(function(line){
  var s=line.trim();
  if(!s)return;
  var pointerOnly=/^(\\d+[.、]|\\(\\d+\\)|eg[:：]|例[:：])?\\s*（示例帧见下方）$/.test(s);
  if(pointerOnly&&lastPointer)return;
  lastPointer=pointerOnly;
  lines.push(s);
 });
 return lines.map(function(s){return '- '+s;}).join('\\n');
}
function mdFeedbackExample(idx){
 var q=feedbackInfo(idx);
 if(!q)return null;
 var fb=DATA[q.target],ex='';
 if(q.kind==='control'){
  var gm=(fb.examples[0]||'').match(/^FF\\d{4}\\d{3}([\\s\\S]*)$/);
  var body=gm?gm[1]:'{"sDevNum":"","iState":1}';
  var fbCode=String(parseInt(DATA[idx].codes[0],10)+50);
  ex='FF'+String(byteLen(body)).padStart(4,'0')+fbCode+body;
 }else{
  ex=fb.examples[0]||'';
 }
 return ex?{codes:q.codes,frame:ex,note:q.note||''}:null;
}
function mdCommand(idx){
 var c=DATA[idx],m=CORE_META[idx]||{};
 var out='### '+c.codes.join(' / ')+' '+c.title+'\\n\\n';
 out+='- 方向：'+c.dir+'\\n';
 out+='- 分类：'+c.catlabel+'\\n';
 var appl=String(c.appl||'').replace(new RegExp('^'+c.codes[0].replace('+','\\\\+')+'-'),'');
 if(m.scope)out+='- 适用：'+m.scope+'\\n';
 else if(appl&&appl!==c.codes[0])out+='- 适用：'+appl+'\\n';
 if(m.use)out+='- 说明：'+m.use+'\\n';
 if(m.key)out+='- '+m.key+'\\n';
 var fb=feedbackInfo(idx),fq=FEEDBACK_QUERY[idx];
 if(fb)out+='- 反馈：'+fb.codes.join(' / ')+(fb.note?'（'+fb.note+'）':'')+'\\n';
 if(fq)out+='- 对应查询：'+fq.codes.join(' / ')+(fq.note?'（'+fq.note+'）':'')+'\\n';
 out+='\\n';
 if(c.fields.length){
  out+='| 字段名称 | 字段 | 类型 | 备注 |\\n| --- | --- | --- | --- |\\n';
  c.fields.forEach(function(f){
   out+='| '+mdCell(f.name)+' | \`'+mdCell(f.field)+'\` | '+mdCell(f.type)+' | '+mdCell(f.remark)+' |\\n';
  });
  out+='\\n';
 }else{
  out+='无字段，发送空 JSON 体 \`{}\`。\\n\\n';
 }
 var note=mdNoteText(c);
 if(note)out+='**备注：**\\n\\n'+note+'\\n\\n';
 if(c.codes.indexOf('702')>=0){
  out+='结构化填写说明：每个节名后面只能填写一个参数，字符串格式为 \`[键名 = 键值]\`；'
   +'Range Gear Setting 可选 chn_delay（通道时延配置）、power_atten（衰减功率配置）、'
   +'out_dist（递推距离配置），格式 \`[key[n] = val]\`（1 ≤ n ≤ 5）；'
   +'Speed Gear Setting 为 \`[sharp_speed[n] = val]\`；Circle Gear Setting 可选 radius、'
   +'shift_dist、shift_dir、dir（0/1）、user_alt；No Fly Spot List 为坐标三元组加 + / -，'
   +'或两组坐标以 = 连接；Config 可选 file_cfg_sw、auto_local_sw（1/0）；'
   +'save=1 保存参数。空字段不组包。\\n\\n';
 }
 var real=realEphemeris(idx);
 if(real){
  Object.keys(real).forEach(function(k){
   out+='**'+real[k].label+'**\\n\\n\`\`\`\\n'+real[k].frame+'\\n\`\`\`\\n\\n';
  });
 }else if(c.examples&&c.examples.length){
  c.examples.forEach(function(e,n){
   out+='**示例帧'+(c.examples.length>1?' '+(n+1):'')+'**\\n\\n\`\`\`\\n'+e+'\\n\`\`\`\\n\\n';
  });
 }else if(GEN_EXAMPLES[idx]){
  var gen=GEN_EXAMPLES[idx];
  var genFrame='FF'+String(byteLen(gen.body)).padStart(4,'0')+gen.code+gen.body;
  out+='**生成示例（原文无示例，数值须替换为真实数据）**\\n\\n\`\`\`\\n'+genFrame+'\\n\`\`\`\\n\\n';
 }else if(idx===66){
  out+='**示例帧**：与 600 设备心跳巡检同一报文，见 600 条示例帧。\\n\\n';
 }
 var fbEx=mdFeedbackExample(idx);
 if(fbEx){
  out+='**反馈示例（'+fbEx.codes.join(' / ')+'）**\\n\\n\`\`\`\\n'+fbEx.frame+'\\n\`\`\`\\n\\n';
 }
 return out;
}
function buildProtocolMarkdown(){
 var header=document.querySelector('header');
 var kicker=header?header.querySelector('.kicker'):null;
 var lede=header?header.querySelector('.lede'):null;
 var footer=document.querySelector('footer');
 var out='# 导航信号源产品应用开发接口协议（B4版）\\n\\n';
 out+='- 版本：B4版 V4.9（UDP + JSON）\\n';
 if(kicker)out+='- 页面版本：'+kicker.textContent.trim()+'\\n';
 if(lede)out+='- '+lede.textContent.trim()+'\\n';
 out+='- 命令总数：79 条、576 个字段；有通用编号的只按通用编号展示，'
  +'产品专用编号见各条别名注（703 别名便携式 624；702 别名便携式 626；'
  +'736 别名便携式 633、信号源 634；737 别名便携式 634；'
  +'786 别名便携式 683、信号源 684；787 别名便携式 684）。\\n';
 if(footer)out+='- 来源：'+footer.textContent.trim()+'\\n';
 out+='\\n';
 out+=mdSection('access');
 out+=mdSection('protocol-diff');
 out+='## 命令（按命令号排序，共 79 条）\\n\\n';
 var order=DATA.map(function(c,idx){return idx;}).sort(function(a,b){
  var ka=DATA[a].codes[0]==='+50'?709.5:parseInt(DATA[a].codes[0],10);
  var kb=DATA[b].codes[0]==='+50'?709.5:parseInt(DATA[b].codes[0],10);
  return ka-kb||a-b;
 });
 order.forEach(function(idx){out+=mdCommand(idx);});
 out+=mdSection('examples');
 out+=mdSection('bitmap-entry');
 out+=mdSection('analysis');
 out+=mdSection('revisions');
 return out.replace(/\\n{3,}/g,'\\n\\n').replace(/\\n*$/,'\\n');
}
function showMdDownloadMsg(text){
 var el=document.getElementById('md-download-msg');
 if(!el){
  el=document.createElement('div');
  el.id='md-download-msg';
  el.setAttribute('role','status');
  document.body.appendChild(el);
 }
 el.textContent=text;
 el.classList.add('show');
 setTimeout(function(){el.classList.remove('show');},3600);
}
document.addEventListener('click',function(ev){
 var btn=ev.target.closest?ev.target.closest('[data-md-download]'):null;
 if(!btn)return;
 try{
  var md=buildProtocolMarkdown();
  if(!md||md.length<1000)throw new Error('生成内容为空');
  var blob=new Blob(['\\ufeff'+md],{type:'text/markdown;charset=utf-8'});
  var url=URL.createObjectURL(blob);
  var a=document.createElement('a');
  a.href=url;
  a.download='B4协议V4.9-导航信号源产品应用开发接口协议.md';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},4000);
  showMdDownloadMsg('已生成并下载协议 .md（'+Math.round(blob.size/1024)+' KB）');
 }catch(err){
  showMdDownloadMsg('下载协议 .md 失败：'+(err&&err.message?err.message:err)+'，请刷新页面后重试');
 }
});

/* search: filters core + optional; matching commands auto-expand their field
   table and highlight hit field rows, everything else stays collapsed */
function cardFrameHit(el,q){
 if(!q||q.length<4)return false;
 var hit=false;
 el.querySelectorAll('[data-copy]').forEach(function(b){
  if(!hit&&(b.getAttribute('data-copy')||'').toLowerCase().indexOf(q)>=0)hit=true;
 });
 return hit;
}
function applySearch(){
 var q=document.getElementById('q').value.trim().toLowerCase();
 var shown=0,coreShown=0,optShown=0,onlyMatch=null,bitmapSearchHits=[];
 document.querySelectorAll('tr.search-hit').forEach(function(row){row.classList.remove('search-hit');});
 document.querySelectorAll('.example-fold.search-hit,.bitmap-fold.search-hit').forEach(function(el){
  el.classList.remove('search-hit');
 });
 function syncCard(el,ok){
  var det=el.querySelector('details.fields');
  if(det)det.open=!!(q&&ok);
  if(q&&ok)el.querySelectorAll('tr[data-search-row]').forEach(function(row){
   row.classList.toggle('search-hit',row.getAttribute('data-search-row').indexOf(q)>=0);
  });
  if(q&&ok){
   /* searching a bitmap field name / chip label expands that block only;
      sibling bitmap blocks in the same card stay (or return to) folded */
   var bitmapFolds=[].slice.call(el.querySelectorAll('details.bitmap-fold'));
   var bitmapHits=bitmapFolds.filter(function(fold){
    var field=(fold.getAttribute('data-bitmap-fold')||'').toLowerCase();
    var head=fold.querySelector('.bitmap-fold-head');
    var headText=head?head.textContent.toLowerCase():'';
    var chipHit=false;
    fold.querySelectorAll('.bit-chip[data-bit-label]').forEach(function(chip){
     if(chip.getAttribute('data-bit-label').toLowerCase().indexOf(q)>=0)chipHit=true;
    });
    return field.indexOf(q)>=0||headText.indexOf(q)>=0||chipHit;
   });
   if(bitmapHits.length){
    bitmapFolds.forEach(function(fold){
     var hit=bitmapHits.indexOf(fold)>=0;
     fold.open=hit;
     fold.classList.toggle('search-hit',hit);
    });
    bitmapHits.forEach(function(fold){bitmapSearchHits.push(fold);});
   }
   /* searching an example frame expands and highlights the hit block */
   if(q.length>=4)el.querySelectorAll('details.example-fold').forEach(function(fold){
    var copy=fold.querySelector('[data-copy]');
    var text=copy?(copy.getAttribute('data-copy')||''):'';
    if(text.toLowerCase().indexOf(q)>=0){
     fold.open=true;fold.classList.add('search-hit');
     var parent=fold.parentElement;
     while(parent&&parent!==el){
      if(parent.tagName==='DETAILS')parent.open=true;
      parent=parent.parentElement;
     }
    }
   });
  }
 }
 document.querySelectorAll('#core-list .cmd').forEach(function(el){
  var ok=!q||el.getAttribute('data-search').indexOf(q)>=0||cardFrameHit(el,q);
  el.classList.toggle('hidden',!ok);
  syncCard(el,ok);
  if(ok){shown++;coreShown++;onlyMatch=el;}
 });
 document.querySelectorAll('#opt-list details.opt').forEach(function(el){
  var ok=!q||el.getAttribute('data-search').indexOf(q)>=0||cardFrameHit(el,q);
  el.classList.toggle('hidden',!ok);
  el.open=!!(q&&ok);
  syncCard(el,ok);
  if(ok){shown++;optShown++;onlyMatch=el;}
 });
 document.querySelectorAll('#opt-list .group').forEach(function(g){
  var any=false;
  g.querySelectorAll('details.opt').forEach(function(el){if(!el.classList.contains('hidden'))any=true;});
  g.classList.toggle('hidden',!any);
 });
 document.getElementById('core').classList.toggle('hidden',!!q&&coreShown===0);
 document.getElementById('optional').classList.toggle('hidden',!!q&&optShown===0);
 /* protocol-diff section is searchable too: when no command matches but
    the section text does, hide
    the no-result box and outline the section instead */
 var pdEl=document.getElementById('protocol-diff');
 var pdHit=!!(q&&pdEl&&pdEl.textContent.toLowerCase().replace(/\\s+/g,'').indexOf(q.replace(/\\s+/g,''))>=0);
 if(pdEl)pdEl.classList.toggle('protocol-search-hit',!!(pdHit&&shown===0));
 document.getElementById('no-result').classList.toggle('hidden',shown>0||pdHit);
 document.querySelectorAll('.side-link[data-cmd-target]').forEach(function(link){
  var target=document.getElementById(link.getAttribute('data-cmd-target'));
  link.classList.toggle('filtered',!!target&&target.classList.contains('hidden'));
 });
 document.getElementById('count').textContent=q?(shown>0?('找到 '+shown+' 条'):(pdHit?'找到协议区别':'找到 0 条')):'';
 if(q&&bitmapSearchHits.length===1){
  var brect=bitmapSearchHits[0].getBoundingClientRect();
  if(brect.top<110||brect.top>window.innerHeight-120)bitmapSearchHits[0].scrollIntoView();
 }else if(q&&shown===1&&onlyMatch){
  var rect=onlyMatch.getBoundingClientRect();
  if(rect.top<110||rect.top>window.innerHeight-120)onlyMatch.scrollIntoView();
 }
}
document.getElementById('q').addEventListener('input',applySearch);
/* anchor into a command (left nav / feedback badge / in-page link):
   expand that command's field table, keep the others collapsed, then scroll */
function openHashTarget(){
 var id=location.hash?location.hash.slice(1):'';
 if(!id)return;
 var el=document.getElementById(id);
 if(!el)return;
 var card=el.closest?el.closest('.cmd,details.opt'):null;
 if(el.classList.contains('hidden')||(card&&card.classList.contains('hidden'))){
  document.getElementById('q').value='';applySearch();
 }
 var isCommand=el.classList.contains('cmd')||el.classList.contains('opt');
 if(isCommand){
  document.querySelectorAll('details.fields').forEach(function(det){det.open=false;});
  document.querySelectorAll('#opt-list details.opt').forEach(function(det){if(det!==el)det.open=false;});
 }
 var d=el;
 while(d){if(d.tagName==='DETAILS')d.open=true;d=d.parentElement;}
 if(isCommand){
  var det=el.querySelector('details.fields');
  if(det)det.open=true;
 }
 if(el.hasAttribute&&el.hasAttribute('data-bitmap-panel')){
  var host=card||document;
  host.querySelectorAll('details.bitmap-fold').forEach(function(fold){fold.open=false;});
  var own=el.querySelector('details.bitmap-fold');
  if(own)own.open=true;
 }
 el.scrollIntoView();
}
window.addEventListener('hashchange',openHashTarget);
openHashTarget();
/* left sidebar: generated command index, collapsible groups, mobile drawer.
   Only the nav collapse preference is remembered across refreshes. */
(function(){
 var sidebar=document.getElementById('sidebar');
 if(!sidebar)return;
 var state=window.__b4SidebarState||{};
 if(!state.groups)state.groups={};
 function sideLink(idx){
  var c=DATA[idx],id=cmdId(c,idx);
  return '<a class="side-link" data-cmd-target="'+id+'" href="#'+id+'"><span class="side-code mono">'+esc(c.codes.join(' / '))+'</span><span class="side-name">'+esc(c.title.replace(/，命令反馈$/,''))+'</span></a>';
 }
 document.getElementById('side-core').innerHTML=
  '<a class="side-link overview" href="#core"><span class="side-name">必要命令总览</span></a>'+CORE.map(sideLink).join('');
 document.getElementById('side-opt').innerHTML=
  '<a class="side-link overview" href="#optional"><span class="side-name">按需命令总览</span></a>'
  +GROUPS.map(function(g,i){
   return '<div class="side-group side-subgroup collapsed" data-group="opt-'+i+'">'
    +'<button type="button" class="side-group-head" aria-expanded="false"><span class="side-group-name">'+esc(g[0])+'</span><span class="side-count">'+g[2].length+'</span><span class="side-chev" aria-hidden="true">▾</span></button>'
    +'<div class="side-group-body">'+g[2].map(sideLink).join('')+'</div></div>';
  }).join('');
 var toggle=document.getElementById('sidebar-toggle');
 var menuBtn=document.getElementById('menu-btn');
 var backdrop=document.getElementById('sidebar-backdrop');
 var mobileQuery=window.matchMedia('(max-width:1024px)');
 function isMobile(){return mobileQuery.matches;}
 function saveState(){
  state.collapsed=document.documentElement.classList.contains('sidebar-collapsed');
  state.groups={};
  sidebar.querySelectorAll('.side-group[data-group]').forEach(function(g){
   state.groups[g.getAttribute('data-group')]=!g.classList.contains('collapsed');
  });
  try{localStorage.setItem('b4-sidebar-state-v1',JSON.stringify(state));}catch(e){}
 }
 function syncGroup(g){
  var head=g.querySelector(':scope > .side-group-head');
  if(head)head.setAttribute('aria-expanded',g.classList.contains('collapsed')?'false':'true');
 }
 sidebar.querySelectorAll('.side-group[data-group]').forEach(function(g){
  var key=g.getAttribute('data-group');
  if(state.groups[key]===false)g.classList.add('collapsed');
  else if(state.groups[key]===true)g.classList.remove('collapsed');
  syncGroup(g);
 });
 function syncToggle(){
  var collapsed=document.documentElement.classList.contains('sidebar-collapsed');
  var open=document.body.classList.contains('sidebar-open');
  if(isMobile()){
   toggle.setAttribute('aria-expanded',open?'true':'false');
   toggle.setAttribute('aria-label','收起导航栏');
   toggle.title='收起导航栏';
  }else{
   toggle.setAttribute('aria-expanded',collapsed?'false':'true');
   toggle.setAttribute('aria-label',collapsed?'展开导航栏':'折叠导航栏');
   toggle.title=collapsed?'展开导航栏':'折叠导航栏';
  }
  menuBtn.setAttribute('aria-expanded',open?'true':'false');
 }
 function closeDrawer(returnFocus){
  if(!document.body.classList.contains('sidebar-open'))return;
  document.body.classList.remove('sidebar-open');
  backdrop.hidden=true;
  syncToggle();
  if(returnFocus)menuBtn.focus();
 }
 function openDrawer(){
  document.body.classList.add('sidebar-open');
  backdrop.hidden=false;
  syncToggle();
  toggle.focus();
 }
 toggle.addEventListener('click',function(){
  if(isMobile()){closeDrawer(true);return;}
  document.documentElement.classList.toggle('sidebar-collapsed');
  saveState();syncToggle();
 });
 menuBtn.addEventListener('click',openDrawer);
 backdrop.addEventListener('click',function(){closeDrawer(true);});
 document.addEventListener('keydown',function(ev){
  if(ev.key==='Escape')closeDrawer(true);
 });
 function onViewportChange(){
  if(!isMobile())closeDrawer(false);
  syncToggle();
 }
 if(mobileQuery.addEventListener)mobileQuery.addEventListener('change',onViewportChange);
 else if(mobileQuery.addListener)mobileQuery.addListener(onViewportChange);
 sidebar.addEventListener('click',function(ev){
  var head=ev.target.closest?ev.target.closest('.side-group-head'):null;
  if(head){
   var group=head.parentElement;
   group.classList.toggle('collapsed');
   syncGroup(group);saveState();
   return;
  }
  var rail=ev.target.closest?ev.target.closest('[data-rail]'):null;
  if(rail){
   document.documentElement.classList.remove('sidebar-collapsed');
   saveState();syncToggle();
   return;
  }
  var link=ev.target.closest?ev.target.closest('.side-link'):null;
  if(!link)return;
  if(isMobile())closeDrawer(false);
  var href=link.getAttribute('href')||'';
  if(href.charAt(0)==='#'&&location.hash===href){
   ev.preventDefault();
   openHashTarget();
  }
 });
 var spyTargets=[];
 sidebar.querySelectorAll('.side-link[href^="#"]').forEach(function(link){
  var id=link.getAttribute('href').slice(1);
  var el=document.getElementById(id);
  if(el)spyTargets.push({id:id,el:el,link:link});
 });
 var activeId='';
 function setActive(id){
  if(id===activeId)return;
  activeId=id;
  spyTargets.forEach(function(t){t.link.classList.toggle('active',t.id===id);});
  sidebar.querySelectorAll('[data-rail]').forEach(function(a){
   a.classList.toggle('active',a.getAttribute('href')==='#'+id);
  });
 }
 function expandAncestorsForHash(){
  var id=location.hash?location.hash.slice(1):'';
  if(!id)return;
  var link=sidebar.querySelector('.side-link[href="#'+id+'"]');
  if(!link)return;
  var node=link.parentElement,changed=false;
  while(node&&node!==sidebar){
   if(node.classList&&node.classList.contains('side-group')&&node.classList.contains('collapsed')){
    node.classList.remove('collapsed');syncGroup(node);changed=true;
   }
   node=node.parentElement;
  }
  if(changed)saveState();
  setActive(id);
 }
 var spyQueued=false;
 function updateSpy(){
  spyQueued=false;
  var current=spyTargets.length?spyTargets[0].id:'';
  for(var i=0;i<spyTargets.length;i++){
   if(!spyTargets[i].el.getClientRects().length)continue;
   if(spyTargets[i].el.getBoundingClientRect().top<=150)current=spyTargets[i].id;
   else break;
  }
  setActive(current);
 }
 function queueSpy(){
  if(spyQueued)return;
  spyQueued=true;
  if(window.requestAnimationFrame)requestAnimationFrame(updateSpy);
  else updateSpy();
 }
 window.addEventListener('scroll',queueSpy,{passive:true});
 window.addEventListener('resize',queueSpy);
 window.addEventListener('hashchange',function(){expandAncestorsForHash();queueSpy();});
 expandAncestorsForHash();
 syncToggle();
 updateSpy();
})();
/* frame builder */
function byteLen(s){return new TextEncoder().encode(s).length;}
document.getElementById('b-build').addEventListener('click',function(){
 var code=document.getElementById('b-code').value.trim();
 var body=document.getElementById('b-json').value.trim();
 var out=document.getElementById('b-out'),msg=document.getElementById('b-msg');
 if(!/^\\d{3}$/.test(code)){msg.className='msg bad';msg.textContent='命令编号须为 3 位数字。';out.textContent='';out.classList.add('hidden');return;}
 try{JSON.parse(body);}catch(e){msg.className='msg bad';msg.textContent='JSON 解析失败：'+e.message;out.textContent='';out.classList.add('hidden');return;}
 var len=byteLen(body);
 if(len>9999){msg.className='msg bad';msg.textContent='协议体 '+len+' 字节，超过 4 位长度字段上限 9999。';out.textContent='';out.classList.add('hidden');return;}
 var frame='FF'+String(len).padStart(4,'0')+code+body;
 out.textContent=frame;
 msg.className='msg '+(len>1200?'bad':'ok');
 msg.textContent='协议体 '+len+' 字节，整帧 '+byteLen(frame)+' 字节。'+(len>1200?'超过 1200 字节，按协议须拆包发送。':'');
});
document.getElementById('b-copy').addEventListener('click',function(){
 var t=document.getElementById('b-out').textContent;if(!t)return;
 if(navigator.clipboard)navigator.clipboard.writeText(t);
});
/* frame parser */
document.getElementById('p-parse').addEventListener('click',function(){
 var s=document.getElementById('p-frame').value.trim();
 var out=document.getElementById('p-out'),msg=document.getElementById('p-msg');
 var m=s.match(/^FF(\\d{4})(\\d{3})([\\s\\S]*)$/);
 if(!m){msg.className='msg bad';msg.textContent='格式不符：应为 FF + 4 位长度 + 3 位命令编号 + JSON 体。';out.textContent='';out.classList.add('hidden');return;}
 var declared=parseInt(m[1],10),code=m[2],body=m[3];
 var actual=byteLen(body);
 var names=DATA.filter(function(c){return c.codes.indexOf(code)>=0||(c.appl&&new RegExp('(^|[^0-9])'+code+'([^0-9]|$)').test(c.appl));}).map(function(c){return c.title+'（'+c.catlabel+(c.codes.indexOf(code)>=0?'':'，通用编号 '+c.codes[0])+'）';});
 var pretty=body,jsonOk=true;
 try{pretty=JSON.stringify(JSON.parse(body),null,2);}catch(e){jsonOk=false;}
 out.classList.remove('hidden');out.textContent='命令编号：'+code+(names.length?'\\n对应命令：'+names.join('；'):'\\n对应命令：未在协议中定义')+'\\n声明长度：'+declared+' 字节\\n实际长度：'+actual+' 字节\\nJSON 体：\\n'+pretty;
 if(declared!==actual){msg.className='msg bad';msg.textContent='长度不符：声明 '+declared+'，实际 '+actual+'（差 '+(actual-declared)+'）。';}
 else if(!jsonOk){msg.className='msg bad';msg.textContent='长度相符，但 JSON 体解析失败（可能是分包片段）。';}
 else{msg.className='msg ok';msg.textContent='长度相符，JSON 解析成功。';}
});
/* back to top: show after scrolling more than one screen */
(function(){
 var btn=document.getElementById('back-to-top');
 if(!btn)return;
 function toggle(){
  var show=window.scrollY>window.innerHeight;
  btn.hidden=!show;
  btn.classList.toggle('show',show);
 }
 window.addEventListener('scroll',toggle,{passive:true});
 window.addEventListener('resize',toggle);
 toggle();
 btn.addEventListener('click',function(){
  var reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
 });
})();
`;var h2=/B4-Bridge-v(\d+\.\d+\.\d+)\.exe/g,g2=/\/releases\/download\/([^/"'<>?#\s]+)\/(B4-Bridge-v(\d+\.\d+\.\d+)\.exe)/g;function y2(e,t){let n=e.split(".").map(Number),a=t.split(".").map(Number);for(let l=0;l<3;l+=1){let i=(n[l]??0)-(a[l]??0);if(i!==0)return i}return 0}function x2(e,t,n){let a=new URL("https://gitee.com/gitcheney/b4-bridge/releases/tag/v1.0"),l=a.pathname.replace(/\/releases\/tag\/[^/]+\/?$/,"");return{tag:e,version:n,filename:t,downloadUrl:`${a.origin}${l}/releases/download/${encodeURIComponent(e)}/${encodeURIComponent(t)}`}}function Qb(e){let t=e.filter((a)=>a.tag&&!/[\s/]/.test(a.tag)&&a.filename&&a.version);if(t.length===0)return null;t.sort((a,l)=>y2(l.version,a.version));let n=t[0];return n?x2(n.tag,n.filename,n.version):null}function Bs(e,t){if(typeof e==="string"){for(let n of e.matchAll(h2)){let a=n[1];if(a)t.set(n[0],a)}return}if(Array.isArray(e)){for(let n of e)Bs(n,t);return}if(e&&typeof e==="object")for(let n of Object.values(e))Bs(n,t)}function v2(e){if(!e||typeof e!=="object"||Array.isArray(e))return null;let t=e,n=typeof t.tag_name==="string"?t.tag_name.trim():typeof t.tagName==="string"?t.tagName.trim():typeof t.tag==="string"?t.tag.trim():"";if(!n)return null;let a=new Map,l=[t.assets,t.attach_files,t.attachments,t.files].find((i)=>Array.isArray(i)&&i.length>0);if(l)Bs(l,a);else for(let[i,r]of Object.entries(t)){if(i==="body"||i==="name"||i==="title"||i==="description")continue;Bs(r,a)}return Qb([...a.entries()].map(([i,r])=>({tag:n,filename:i,version:r})))}function S2(e){let t=e.replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'"),n=[];for(let a of t.matchAll(g2)){let l=a[1],i=a[2],r=a[3];if(!l||!i||!r)continue;let s=l;try{s=decodeURIComponent(l)}catch{}n.push({tag:s,filename:i,version:r})}return Qb(n)}async function jb(e,t){let n=new AbortController,a=window.setTimeout(()=>n.abort(),8000);try{return await fetch(e,{method:"GET",headers:{Accept:t},cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:n.signal})}finally{window.clearTimeout(a)}}async function $b(){let e=new URL("https://gitee.com/gitcheney/b4-bridge/releases/tag/v1.0"),t=e.pathname.replace(/\/releases\/tag\/[^/]+\/?$/,""),n=e.pathname.split("/").filter(Boolean).pop()??"",a=`${e.origin}/api/v5/repos${t}/releases/tags/`+encodeURIComponent(n);try{let r=await jb(a,"application/json");if(!r.ok)throw Error(`release api ${r.status}`);let s=v2(await r.json());if(s)return s;throw Error("release api payload has no bridge exe")}catch{}let l=await jb("https://gitee.com/gitcheney/b4-bridge/releases/tag/v1.0","text/html");if(!l.ok)throw Error(`release page ${l.status}`);let i=S2(await l.text());if(!i)throw Error("release page has no bridge exe attachment");return i}var gr={init:"初始化",login:"登录",decision:"判断",command:"发命令",monitor:"监控",end:"结束"},Zb={code:"619",name:"更新接收端 IP、端口（登录）",anchor:"cmd-619-17",feedback:"669（+50 通用反馈）；随后设备周期上报 600",frame:'FF0037619{"sIP":"192.168.10.230","iPort":9098}',frameNote:"原文示例帧，sIP / iPort 换成本机接收 IP / 端口",jump:"builder"},En={code:"600",name:"设备心跳巡检",anchor:"cmd-600-0",feedback:"600 本身即周期上报（默认 1 s）",jump:"card"},nf={code:"601",name:"设置诱骗位置",anchor:"cmd-601-1",feedback:"651（+50 通用反馈）",frame:'FF0052601{"dbLon":104.0759937,"dbLat":30.5611823,"dbAlt":320}',frameNote:"原文示例帧，经纬高换成实际位置",jump:"builder"},Yb=[{id:"portable-625",title:"示例一：便携式诱骗配置开发流程（625 控制）",subtitle:"发信号与诱骗模式均通过 625 指令控制；619 登录后以 600 心跳判定就绪。",steps:[{id:"p-start",no:"启动",title:"客户端启动",kind:"init",action:"建立 UDP 收发与报文解析模块。",commands:[],wait:"无（本地初始化）",pass:"UDP 收发与报文解析模块就绪。"},{id:"p-init",no:"1",title:"初始化通信",kind:"init",action:"设备固定 UDP 端口 9099；按协议封装 UTF-8 JSON 报文。客户端需准备接收 IP / 端口，用于心跳与查询反馈。",commands:[],wait:"无（本地初始化）",pass:"本地接收端口已监听，发送目标为设备 9099 端口。",notes:["帧格式：FF + 4 位十进制长度 + 3 位命令号 + JSON，协议体超过 1200 字节拆包。"]},{id:"p-login",no:"2",title:"发送 619 登录报文",kind:"login",action:"写入接收端 IP、端口等信息，建立设备与客户端的通信关联。设备收到 619 后才响应后续控制指令，并开始周期上报 600。",commands:[Zb],wait:"600 心跳开始周期上报",pass:"收到 600 心跳，说明设备已按写入的接收 IP / 端口回送。",fields:["sIP 接收端 IP","iPort 接收端端口"]},{id:"p-heartbeat",no:"3",title:"接收并解析 600 心跳巡检",kind:"monitor",action:"解析系统状态、时钟状态、当前位置、设备类型及频点开关状态。600 持续作为状态来源；按需 736 查询、解析 786 反馈补齐诱骗控制状态。",commands:[En],wait:"600 周期帧（默认 1 s 一帧）",pass:"能持续解析 600 的系统 / 时钟 / 定位 / 设备类型 / 频点开关状态。",fields:["iSysSta 系统状态","iOcxoSta 时钟状态","dbFixLon / dbFixLat / dbFixAlt 当前位置","iDevType 设备类型（频点位图）","iFreqSwitchSta 频点开关状态"]},{id:"p-ready",no:"判断",title:"设备是否满足配置前提？",kind:"decision",action:"依据 600 的系统 / 时钟 / 设备状态判定设备是否满足配置前提。",commands:[En],wait:"下一帧 600 心跳",pass:"是：进入状态补齐（4A / 4B）。否：继续等待 600，不下发配置。",loopLabel:"否：继续等待 600",branches:[{label:"是",title:"满足配置前提",detail:"进入 4A 频点信息与 4B 诱骗控制状态补齐。"},{label:"否",title:"未满足",detail:"继续等待 600，状态满足后再配置。"}]},{id:"p-freq",no:"4A",title:"解析设备类型与频点信息",kind:"command",action:"从 600 解析 iDevType，判断是否需要扩展频点查询。需要：发送 739、解析 789；无需：使用 600 基础频点状态。",commands:[{code:"739",name:"查询频点信息",anchor:"cmd-739-53",feedback:"789",frame:'FF0020739{"iFreqInfoReqL2":1}',frameNote:"原文示例帧（查 L2 扩展频点），按需换频点字段",jump:"builder"},{code:"789",name:"查询频点信息反馈",anchor:"cmd-789-73",feedback:"739 的反馈",jump:"card"}],wait:"789 反馈（需要扩展频点时）",pass:"逐频点状态齐全，或已确认只需 600 基础频点状态。",fields:["iDevType（600）","789：iState / sWorkSta / iSatNum / aPRN / iSwitch / fAtten / fDelay 及各 aFreqInfo* 数组"],branches:[{label:"需要",title:"发送 739 → 解析 789",detail:"补齐逐频点工作、卫星、开关及射频参数。"},{label:"无需",title:"使用 600 基础频点状态",detail:"不发 739，直接用 600 的 iDevType / iFreqSwitchSta。"}]},{id:"p-ctrl-state",no:"4B",title:"诱骗控制状态补齐",kind:"command",action:"发送 736 通用查询（可一次请求全部状态），解析 786 通用查询反馈。",commands:[{code:"736",name:"查询诱骗控制参数",anchor:"cmd-736-41",feedback:"786",frame:'FF0021736{"iDevEmitRequest":1}',frameNote:"原文示例帧（单项查询）；支持同时查询所有状态，字段在组包区勾选",jump:"builder"},{code:"786",name:"查询诱骗控制参数反馈",anchor:"cmd-786-61",feedback:"736 的反馈",jump:"card"}],wait:"786 反馈",pass:"786 的 iState=1，运行 / 发射 / 模式等控制状态已补齐。",fields:["786：iState（0 失败 / 1 成功 / 2 不支持）","iDevRunRequest 初始化状态","iDevEmitRequest 关闭 / 干扰发射 / 诱骗发射","iDevRcvRequest / iDevWarnRequest 接收与告警","iDevModeRequest / Heading / ExpelAngle / 功率挡位 / 速度挡位"]},{id:"p-model",no:"状态",title:"状态模型建立",kind:"monitor",action:"600 给设备实时健康 / 定位 / 基础频点状态，789 给逐频点工作、卫星、开关及射频参数，786 给诱骗设备运行、发射和模式等控制状态。界面状态以三类报文合并显示，并对失败 / 不支持提示。",commands:[],wait:"600 / 789 / 786 三类报文持续更新",pass:"三类状态合并成统一状态模型，失败 / 不支持有明确提示。"},{id:"p-mode",no:"5",title:"通过 625 选择功能并设置诱骗参数",kind:"command",action:"航向诱导使用 iSwitchHeadingCtrl，诱骗模式使用 iSwitchLureCtrl，两者不可同时生效；速度 / 功率挡位及设备朝向同由 625 配置。四种功能选一：",commands:[{code:"625",name:"诱骗模式及发射控制",anchor:"cmd-625-23",feedback:"675（+50 通用反馈）",jump:"builder"}],wait:"675 反馈 iState=1（可再用 736 → 786 核对模式状态）",pass:"功能已选定，且航向诱导与诱骗模式没有同时生效。",fields:["iSwitchHeadingCtrl 航向诱导 0~360","iSwitchLureCtrl 2 圆周 / 3 迫降 / 4 压制","iDeviceHeading 设备朝向","iSwitchSpeedGear 速度挡位（3 为坠机档位）","iSwitchPowerGear 功率挡位"],branches:[{label:"航向诱导 / 驱离",title:"625：iSwitchHeadingCtrl = 0~360",detail:"配合 iDeviceHeading 实时更新设备朝向；不同时设置 iSwitchLureCtrl。",frame:'FF0026625{"iSwitchHeadingCtrl":200}'},{label:"圆周运动诱骗",title:"625：iSwitchLureCtrl = 2",detail:"按需设置 iSwitchSpeedGear / iSwitchPowerGear；相关参数以设备配置文件为准。",frame:'FF0021625{"iSwitchLureCtrl":2}'},{label:"迫降诱骗",title:"625：iSwitchLureCtrl = 3",detail:"先确保配置文件中已配置禁飞区坐标；速度挡位 3 为坠机档位，谨慎使用。",frame:'FF0021625{"iSwitchLureCtrl":3}'},{label:"压制干扰",title:"625：iSwitchLureCtrl = 4",detail:"按实际需求选择频点与功率挡位；执行前确认授权与安全边界。",frame:'FF0021625{"iSwitchLureCtrl":4}'}]},{id:"p-position",no:"6",title:"按需同步诱骗位置（601）",kind:"command",action:"填写 dbLon / dbLat / dbAlt；设备移动或位置变化后重新同步。仅在业务需要设置诱骗位置时执行。",commands:[nf],wait:"651 反馈 iState=1",pass:"诱骗位置已同步；不需要设置位置时可跳过本步。",fields:["dbLon 经度","dbLat 纬度","dbAlt 高度"]},{id:"p-emit-on",no:"7",title:"通过 625 发信号 / 开启发射",kind:"command",action:"全局开关 iSwitchEmit = 1；分频点由 iSwitchEmitAsType 位图控制。先完成步骤 5 的功能选择，再下发发射开关（协议要求）。",commands:[{code:"625",name:"诱骗模式及发射控制",anchor:"cmd-625-23",feedback:"675（+50 通用反馈）",frame:'FF0017625{"iSwitchEmit":1}',frameNote:"原文示例帧",jump:"builder"}],wait:"675 反馈 iState=1，600 / 786 显示发射状态",pass:"发射已开启，状态与所选功能一致。",fields:["iSwitchEmit 0 关闭 / 1 开启","iSwitchEmitAsType 分频点发射位图（便携式产品）"]},{id:"p-monitor",no:"8",title:"运行中持续监控与闭环校验",kind:"monitor",action:"持续解析 600；按需轮询 739 → 789 与 736 → 786。发现告警、状态异常或反馈失败时，停止发射并提示处理。",commands:[En],wait:"600 周期帧；按需的 789 / 786 反馈",pass:"运行状态正常；异常时已停止发射并提示。"},{id:"p-end-decision",no:"判断",title:"是否结束任务？",kind:"decision",action:"人工结束 / 状态异常 / 安全策略触发时结束任务。",commands:[],wait:"人工操作或异常 / 安全策略触发",pass:"是：关闭信号发射。否：继续监控。",loopLabel:"否：继续监控",branches:[{label:"是",title:"结束任务",detail:"通过 625 关闭信号发射。"},{label:"否",title:"继续运行",detail:"回到步骤 8 继续监控与闭环校验。"}]},{id:"p-emit-off",no:"关闭",title:"通过 625 关闭信号发射",kind:"command",action:"下发 iSwitchEmit = 0，确认 600 / 786 显示发射已关闭。",commands:[{code:"625",name:"诱骗模式及发射控制",anchor:"cmd-625-23",feedback:"675（+50 通用反馈）",frame:'FF0017625{"iSwitchEmit":0}',jump:"builder"}],wait:"675 反馈 iState=1，且 600 / 786 显示已关闭",pass:"发射已关闭并经 600 / 786 确认。",fields:["iSwitchEmit = 0"]},{id:"p-end",no:"结束",title:"结束（按需发送 620 注销）",kind:"end",action:"任务结束；按需发送 620 注销 / 清空接收端信息。",commands:[{code:"620",name:"清空接收端 IP、端口（注销）",anchor:"cmd-620-18",feedback:"670（+50 通用反馈）",frame:'FF0037620{"sIP":"192.168.10.230","iPort":9098}',frameNote:"原文示例帧，sIP / iPort 与 619 写入的一致",jump:"builder"}],wait:"670 反馈 iState=1（发送 620 时）",pass:"流程结束，发射保持关闭。"}]},{id:"platform-602",title:"示例二：诱骗设备配置开发流程（602 发射开关）",subtitle:"诱骗配置控制平台流程：619 登录后解析 600，602 先关发射，配置完再开启，结束关闭。",steps:[{id:"c-start",no:"启动",title:"无雷达配合方式 / 上电启动",kind:"init",action:"设备上电，控制平台按无雷达配合方式启动。",commands:[],wait:"设备上电完成",pass:"设备已上电，平台进入通信初始化。"},{id:"c-init",no:"1",title:"初始化通信",kind:"init",action:"设备固定 UDP 端口 9099；按协议封装 UTF-8 JSON 报文，准备本机接收 IP / 端口。",commands:[],wait:"无（本地初始化）",pass:"本地接收端口已监听，发送目标为设备 9099 端口。",notes:["帧格式：FF + 4 位十进制长度 + 3 位命令号 + JSON，协议体超过 1200 字节拆包。"]},{id:"c-login",no:"2",title:"发送 619 登录报文",kind:"login",action:"写入接收端 IP、端口等信息；设备周期上报 600。",commands:[Zb],wait:"600 心跳开始周期上报",pass:"收到 600 心跳。",fields:["sIP 接收端 IP","iPort 接收端端口"]},{id:"c-heartbeat",no:"3",title:"接收并解析 600 心跳巡检",kind:"monitor",action:"解析系统、时钟、当前位置、设备类型及频点开关状态。600 心跳需持续解析：iSysSta、iOcxoSta、dbFixLon / Lat / Alt、iDevType、iFreqSwitchSta 及设备基础工作状态。",commands:[En],wait:"600 周期帧（默认 1 s 一帧）",pass:"能持续解析 600 的系统 / 时钟 / 定位 / 设备类型 / 频点状态。",fields:["iSysSta 系统状态","iOcxoSta 时钟状态","dbFixLon / dbFixLat / dbFixAlt 当前位置","iDevType 设备类型（频点位图）","iFreqSwitchSta 频点开关状态"]},{id:"c-emit-off-first",no:"4",title:"602 关闭发射（安全初始态）",kind:"command",action:"先用 602 关闭发射，确认所有频点保持关闭后，再进入参数配置。",commands:[{code:"602",name:"诱骗发射开关",anchor:"cmd-602-2",feedback:"652（+50 通用反馈）",frame:'FF0027602{"iWorkMode":1,"iSwitch":0}',frameNote:"按字段组包：iWorkMode 必填，iSwitch 为所有频点开关（与单频点开关互斥）",jump:"builder"}],wait:"652 反馈 iState=1，600 显示频点全关",pass:"所有频点保持关闭，处于安全初始态。",fields:["iWorkMode 工作模式（必填，1 诱骗）","iSwitch 所有频点开关 0 关 / 1 开"]},{id:"c-devtype",no:"5",title:"解析 600 设备类型（iDevType）",kind:"monitor",action:"确认支持的频点与能力范围。基础频点：GPS-L1、BDS-B1I、GLO-G1、GAL-E1；扩展频点发送 739 查询，解析 789 反馈。平台应按频点展示星历、发射开关、卫星数与异常状态。",commands:[En,{code:"739",name:"查询频点信息（扩展频点）",anchor:"cmd-739-53",feedback:"789",frame:'FF0020739{"iFreqInfoReqL2":1}',frameNote:"原文示例帧（查 L2 扩展频点），按需换频点字段",jump:"builder"}],wait:"600 的 iDevType；扩展频点时等 789 反馈",pass:"已确认设备支持的频点与能力范围，后续只配置支持的频点。",fields:["iDevType 频点位图（600）","789：iState / sWorkSta / iSatNum / aPRN / iSwitch / fAtten / fDelay"]},{id:"c-ready",no:"判断",title:"设备是否就绪？",kind:"decision",action:"判断条件：iOcxoSta = 3 且 iSysSta = 2。设备未就绪时，保持关闭发射并继续等待状态更新。",commands:[En],wait:"下一帧 600 心跳",pass:"是（iOcxoSta=3 && iSysSta=2）：进入定位同步。否：继续解析 600，保持关闭发射。",fields:["iOcxoSta = 3（锁定）","iSysSta = 2（准备就绪）"],loopLabel:"否：继续解析 600",branches:[{label:"是",title:"iOcxoSta=3 && iSysSta=2",detail:"设备就绪，解析设备经纬度并同步位置。"},{label:"否",title:"未就绪",detail:"继续解析 600，保持关闭发射，等待状态更新。"}]},{id:"c-position-read",no:"6",title:"解析 600 设备经纬度",kind:"monitor",action:"解析 dbFixLon / dbFixLat / dbFixAlt。定位同步原则：设备静止时，上电记录一次位置；设备移动时，关发射并重定位后记录新位置。",commands:[En],wait:"600 周期帧中的定位字段",pass:"已取得设备当前经纬高。",fields:["dbFixLon","dbFixLat","dbFixAlt"]},{id:"c-position-set",no:"7",title:"601 设置设备经纬度",kind:"command",action:"同步定位位置；设备移动并重定位后重新设置。",commands:[nf],wait:"651 反馈 iState=1",pass:"设备经纬度已同步。",fields:["dbLon 经度","dbLat 纬度","dbAlt 高度"]},{id:"c-ephemeris",no:"判断",title:"星历是否有效？",kind:"decision",action:"判断条件：sWorkStaXXX 的 B2 = 0。星历无效时，保持关闭发射并继续等待状态更新。",commands:[En],wait:"下一帧 600 心跳（或 789 的 sWorkSta）",pass:"是（sWorkStaXXX 的 B2=0）：进入模式配置。否：等待星历，保持关闭发射。",fields:["sWorkStaL1 / sWorkStaB1I / sWorkStaG1 / sWorkStaE1 的 B2 = 0"],loopLabel:"否：等待星历",branches:[{label:"是",title:"sWorkStaXXX 的 B2 = 0",detail:"星历有效，选择诱骗功能模式并配置。"},{label:"否",title:"星历无效",detail:"等待星历，保持关闭发射。"}]},{id:"c-mode",no:"8",title:"选择诱骗功能模式",kind:"decision",action:"三种模式选一，按各自配置链下发（后续步骤按模式取舍）：",commands:[],wait:"人工选择模式",pass:"已选定一种模式，并按其配置链进入参数下发。",branches:[{label:"定向驱离",title:"配置链：601 → 604 → 603 → 608",detail:"601 设置设备经纬度，604 设置通道时延，603 设置功率衰减，608 设置速度和方向。"},{label:"坠机（盘旋）",title:"配置链：601 → 604 → 603 → 610",detail:"601 设置设备经纬度，604 设置通道时延，603 设置功率衰减，610 设置圆周运动。"},{label:"禁飞区（定点位置）",title:"配置链：601 → 604 → 603",detail:"601 设置禁飞区经纬度，604 设置通道时延，603 设置功率衰减；不发 608 / 610。"}]},{id:"c-cfg-601",no:"8A",title:"601 设置经纬度（按模式）",kind:"command",action:"定向驱离 / 坠机（盘旋）：601 设置设备经纬度；禁飞区（定点位置）：601 设置禁飞区经纬度。",commands:[nf],wait:"651 反馈 iState=1",pass:"本模式的位置参数已下发。",fields:["dbLon 经度","dbLat 纬度","dbAlt 高度"]},{id:"c-cfg-604",no:"8B",title:"604 设置通道时延",kind:"command",action:"精准诱骗时，信号时延按照目标距离进行设置，换算关系为：时延（ns）= 距离（m）×（-3.3 ns/m）。只发设备支持频点的字段。",commands:[{code:"604",name:"设置诱骗设备通道时延值",anchor:"cmd-604-4",feedback:"654（+50 通用反馈）",frame:'FF0014604{"fDelayL1":5}',frameNote:"原文示例帧；实际值按 delay(ns) = 距离(m) × (-3.3 ns/m) 计算",jump:"builder"}],wait:"654 反馈 iState=1",pass:"各频点通道时延已按距离换算下发。",fields:["fDelay + 频点名，如 fDelayL1 / fDelayB1I（单位 ns）"]},{id:"c-cfg-603",no:"8C",title:"603 设置功率衰减",kind:"command",action:"在不考虑环境影响的情况下，可将输出功率设置为最大（衰减设为 0 dB）；若系统接入功放，则应将衰减设置为功放允许的最小值，并确保功放始终工作在线性区域。只发设备支持频点的字段。",commands:[{code:"603",name:"设置诱骗设备功率衰减值",anchor:"cmd-603-3",feedback:"653（+50 通用反馈）",frame:'FF0014603{"fAttenL1":0}',frameNote:"原文示例帧（衰减 0 dB）",jump:"builder"}],wait:"653 反馈 iState=1",pass:"各频点功率衰减已下发，接功放时功放保持在线性区域。",fields:["fAtten + 频点名，如 fAttenL1 / fAttenB1I（范围 0~89 dB）"]},{id:"c-cfg-608",no:"8D",title:"608 设置速度和方向（仅定向驱离）",kind:"command",action:"定向驱离模式下发模拟初速度大小与方向；坠机（盘旋）与禁飞区模式跳过本步。",commands:[{code:"608",name:"设置模拟初速度参数",anchor:"cmd-608-8",feedback:"658（+50 通用反馈）",frame:'FF0040608{"fInitSpeedVal":10,"fInitSpeedHead":20}',frameNote:"原文示例帧",jump:"builder"}],wait:"658 反馈 iState=1",pass:"速度和方向已下发（非定向驱离模式则已跳过）。",fields:["fInitSpeedVal 初速度大小（m/s）","fInitSpeedHead 初速度方向（度）"]},{id:"c-cfg-610",no:"8E",title:"610 设置圆周运动（仅坠机盘旋）",kind:"command",action:"坠机（盘旋）模式下发圆周运动参数；定向驱离与禁飞区模式跳过本步。圆周运动速度越大，无人机越容易因过载或控制失稳而发生坠机；通常无人机的典型飞行速度小于 20 m/s，因此建议运动模式的速度上限不超过 30 m/s。",commands:[{code:"610",name:"设置模拟圆周运动参数",anchor:"cmd-610-10",feedback:"660（+50 通用反馈）",frame:'FF0049610{"fCirRadius":100,"fCirCycle":200,"iCirRotDir":0}',frameNote:"原文示例帧；圆周速度 = 2π × fCirRadius / fCirCycle，建议不超过 30 m/s",jump:"builder"}],wait:"660 反馈 iState=1",pass:"圆周运动参数已下发且圆周速度不超过 30 m/s（非坠机模式则已跳过）。",fields:["fCirRadius 圆周半径（m）","fCirCycle 运动周期（s）","iCirRotDir 0 顺时针 / 1 逆时针"]},{id:"c-emit-on",no:"9",title:"602 开启所有频点发射",kind:"command",action:"配置完成后用 602 开启所有频点发射，按已选择模式持续运行。",commands:[{code:"602",name:"诱骗发射开关",anchor:"cmd-602-2",feedback:"652（+50 通用反馈）",frame:'FF0027602{"iWorkMode":1,"iSwitch":1}',frameNote:"按字段组包：iWorkMode 必填，iSwitch 为所有频点开关（与单频点开关互斥）",jump:"builder"}],wait:"652 反馈 iState=1，600 显示频点开启",pass:"所有频点发射已开启，按所选模式运行。",fields:["iWorkMode 工作模式（必填，1 诱骗）","iSwitch 所有频点开关 0 关 / 1 开"]},{id:"c-monitor",no:"10",title:"运行中持续解析 600 状态",kind:"monitor",action:"监测设备、定位、星历及频点运行状态。设备未就绪或星历无效时，保持关闭发射并继续等待状态更新。",commands:[En],wait:"600 周期帧",pass:"运行状态正常；未就绪 / 星历无效时已保持关闭发射。"},{id:"c-end-decision",no:"判断",title:"诱骗是否结束？",kind:"decision",action:"判断诱骗任务是否结束。",commands:[],wait:"人工操作或任务条件触发",pass:"是：关闭所有频点发射。否：继续运行与监控。",loopLabel:"否：继续运行与监控",branches:[{label:"是",title:"结束诱骗",detail:"602 关闭所有频点发射。"},{label:"否",title:"继续运行",detail:"回到步骤 10 继续运行与监控。"}]},{id:"c-emit-off",no:"11",title:"602 关闭所有频点发射",kind:"command",action:"用 602 关闭所有频点发射，确认 600 显示频点全关。",commands:[{code:"602",name:"诱骗发射开关",anchor:"cmd-602-2",feedback:"652（+50 通用反馈）",frame:'FF0027602{"iWorkMode":1,"iSwitch":0}',jump:"builder"}],wait:"652 反馈 iState=1，600 显示频点全关",pass:"所有频点发射已关闭并经 600 确认。",fields:["iWorkMode 工作模式（必填，1 诱骗）","iSwitch = 0"]},{id:"c-end",no:"结束",title:"流程结束",kind:"end",action:"诱骗流程结束，发射保持关闭。",commands:[],wait:"无",pass:"流程结束。"}]}];var Cn=[],Jb=new Set;function Kb(){for(let e of Jb)e(Cn.length)}function Wb(e){Jb.add(e),e(Cn.length)}function w2(){let e=new Set,t=(a)=>{if(a instanceof HTMLElement)e.add(a)},n=document.querySelector(".wrap")??document.body;while(n)t(n),n=n.parentElement;return t(document.querySelector("[data-generated-space-root]")),t(document.querySelector("[data-hatch-space-root]")),t(document.scrollingElement),t(document.documentElement),t(document.body),t(document.getElementById("sidebar")),[...e]}function k2(){let e=null;if(document.querySelectorAll('.cmd[id^="cmd-"], details.opt[id^="cmd-"]').forEach((n)=>{if(!n.getClientRects().length)return;if(n.getBoundingClientRect().top<=170)e=n.id}),e)return e;let t=window.location.hash.slice(1);return t.startsWith("cmd-")&&document.getElementById(t)?t:null}function A2(){let e=[];document.querySelectorAll("details.fields, details.opt, details.bitmap-fold").forEach((n)=>e.push({el:n,open:n.open}));let t=[];return document.querySelectorAll("tr.ss-field-hit, tr.freq-field-hit").forEach((n)=>{if(n.classList.contains("ss-field-hit"))t.push({el:n,cls:"ss-field-hit"});if(n.classList.contains("freq-field-hit"))t.push({el:n,cls:"freq-field-hit"})}),{at:Date.now(),positions:w2().map((n)=>({el:n,top:n.scrollTop})),windowTop:window.scrollY,hash:window.location.hash,cmdId:k2(),folds:e,fieldHits:t}}function _a(){let e=A2(),t=Cn[Cn.length-1];if(t&&e.at-t.at<400&&Math.abs(e.windowTop-t.windowTop)<=2&&e.positions.every((n)=>{let a=t.positions.find((l)=>l.el===n.el);return!a||Math.abs(n.top-a.top)<=2}))return;if(Cn.push(e),Cn.length>50)Cn.splice(0,Cn.length-50);Kb()}function eh(){let e=Cn.pop();if(Kb(),!e)return;for(let a of e.folds)if(a.el.isConnected)a.el.open=a.open;document.querySelectorAll("tr.ss-field-hit, tr.freq-field-hit").forEach((a)=>a.classList.remove("ss-field-hit","freq-field-hit"));for(let a of e.fieldHits)if(a.el.isConnected)a.el.classList.add(a.cls);try{history.replaceState(null,"",e.hash||window.location.pathname+window.location.search)}catch{}let n=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";for(let a of e.positions)if(a.el.isConnected)a.el.scrollTo({top:a.top,behavior:n});if(window.scrollTo({top:e.windowTop,behavior:n}),document.querySelectorAll(".ss-jump-flash, .flow-jump-flash").forEach((a)=>a.classList.remove("ss-jump-flash","flow-jump-flash")),e.cmdId){let a=document.getElementById(e.cmdId);if(a)a.offsetWidth,a.classList.add("ss-jump-flash"),window.setTimeout(()=>a.classList.remove("ss-jump-flash"),2600);document.querySelectorAll(".side-link[href^='#']").forEach((l)=>l.classList.toggle("active",l.getAttribute("href")===`#${e.cmdId}`))}}var Xb=!1;function th(){if(Xb)return;Xb=!0,document.addEventListener("click",(e)=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;let n=e.target?.closest?.('a[href^="#"]');if(!n||n.hasAttribute("download"))return;let a=n.getAttribute("href")??"";if(a.length<=1)return;if(!document.getElementById(a.slice(1)))return;_a()},!0)}var B2=Symbol.for("react.transitional.element"),L2=Symbol.for("react.fragment");function nh(e,t,n){var a=null;if(n!==void 0&&(a=""+n),t.key!==void 0&&(a=""+t.key),"key"in t){n={};for(var l in t)l!=="key"&&(n[l]=t[l])}else n=t;return t=n.ref,{$$typeof:B2,type:e,key:a,ref:t!==void 0?t:null,props:n}}var ge=L2,d=nh,v=nh;var af=[{id:"wizard",label:"分步向导",badge:"方案一 · 分步向导"},{id:"chart",label:"可点击流程图",badge:"方案二 · 可点击流程图"},{id:"cards",label:"步骤卡片",badge:"方案三 · 步骤卡片"}],lh="b4-flow-scheme-v1";function E2(){try{let e=localStorage.getItem(lh);if(e==="wizard"||e==="chart"||e==="cards"||e==="compare")return e}catch{}return"compare"}function C2(e){if(_a(),location.hash!==`#${e.anchor}`)location.hash=e.anchor;window.setTimeout(()=>{let t=document.getElementById(e.anchor);if(!t)return;let n=t;while(n){if(n.tagName==="DETAILS")n.open=!0;n=n.parentElement}let a=e.jump==="builder"?t.querySelector(".builder")??t:t;a.scrollIntoView({behavior:"smooth",block:"start"}),a.classList.add("flow-jump-flash"),window.setTimeout(()=>a.classList.remove("flow-jump-flash"),1800)},80)}function ih({step:e}){if(e.commands.length===0)return null;return d("span",{className:"flow-jump-btns",children:e.commands.map((t)=>v("button",{type:"button",className:"flow-jump-btn",onClick:()=>C2(t),"aria-label":`跳到 ${t.code} ${t.jump==="builder"?"组包区":"命令卡"}`,children:["跳到 ",t.code," ",t.jump==="builder"?"组包区":"命令卡"," →"]},`${e.id}-${t.code}`))})}function rh({cmd:e}){return v("div",{className:"flow-cmd",children:[v("div",{className:"flow-cmd-head",children:[d("span",{className:"flow-cmd-code",children:e.code}),d("span",{className:"flow-cmd-name",children:e.name}),e.feedback?v("span",{className:"flow-cmd-fb",children:["反馈：",e.feedback]}):null]}),e.frame?d("code",{className:"flow-frame",children:e.frame}):null,e.frameNote?d("p",{className:"flow-frame-note",children:e.frameNote}):null]})}function oh({step:e}){if(!e.branches||e.branches.length===0)return null;return d("div",{className:"flow-branches","aria-label":`${e.title}的分支`,children:e.branches.map((t)=>v("div",{className:"flow-branch",children:[d("span",{className:"flow-branch-label",children:t.label}),d("strong",{children:t.title}),d("p",{children:t.detail}),t.frame?d("code",{className:"flow-frame",children:t.frame}):null]},`${e.id}-${t.label}`))})}function sh({step:e,showBranches:t=!0}){return v("div",{className:"flow-detail",children:[v("dl",{className:"flow-dl",children:[v("div",{children:[d("dt",{children:"要做的事"}),d("dd",{children:e.action})]}),v("div",{children:[d("dt",{children:"要发的命令"}),d("dd",{children:e.commands.length>0?e.commands.map((n)=>d(rh,{cmd:n},`${e.id}-${n.code}`)):d("span",{className:"flow-none",children:"无下发命令"})})]}),v("div",{children:[d("dt",{children:"要等的反馈"}),d("dd",{children:e.wait})]}),v("div",{children:[d("dt",{children:"通过条件"}),d("dd",{children:e.pass})]}),e.fields&&e.fields.length>0?v("div",{children:[d("dt",{children:"关键字段"}),d("dd",{children:d("span",{className:"flow-fields",children:e.fields.map((n)=>d("i",{children:n},n))})})]}):null,e.notes&&e.notes.length>0?v("div",{children:[d("dt",{children:"注意事项"}),d("dd",{children:e.notes.join(" ")})]}):null]}),t?d(oh,{step:e}):null,d(ih,{step:e})]})}function lf({step:e}){return v(ge,{children:[d("span",{className:`flow-kind flow-kind-${e.kind}`,children:gr[e.kind]}),d("span",{className:"flow-step-no",children:e.no}),d("strong",{className:"flow-step-title",children:e.title})]})}function N2({flow:e}){let[t,n]=q(0),a=e.steps.length,l=e.steps[Math.min(t,a-1)]??e.steps[0];if(!l)return null;return v("div",{className:"flow-wizard",children:[v("div",{className:"flow-wizard-bar",children:[v("span",{className:"flow-wizard-count","aria-live":"polite",children:["第 ",t+1," 步 / 共 ",a," 步"]}),d("span",{className:"flow-wizard-progress","aria-hidden":"true",children:d("i",{style:{width:`${(t+1)/a*100}%`}})})]}),d("div",{className:"flow-wizard-steps",role:"group","aria-label":`${e.title}步骤条`,children:e.steps.map((i,r)=>d("button",{type:"button",className:`flow-wizard-dot flow-kind-${i.kind}${r===t?" active":""}${r<t?" done":""}`,onClick:()=>n(r),"aria-label":`第 ${r+1} 步：${i.title}`,"aria-current":r===t?"step":void 0,title:i.title,children:i.no},i.id))}),v("div",{className:`flow-wizard-card flow-kind-border-${l.kind}`,children:[d("div",{className:"flow-step-head",children:d(lf,{step:l})}),d(sh,{step:l})]}),v("div",{className:"flow-wizard-nav",children:[d("button",{type:"button",className:"flow-nav-btn",disabled:t===0,onClick:()=>n((i)=>Math.max(0,i-1)),children:"← 上一步"}),d("button",{type:"button",className:"flow-nav-btn primary",disabled:t>=a-1,onClick:()=>n((i)=>Math.min(a-1,i+1)),children:t>=a-1?"已是最后一步":"下一步 →"})]})]})}function D2({flow:e}){let[t,n]=q(2);return v("div",{className:"flow-chart",children:[v("div",{className:"flow-legend","aria-label":"节点类型图例",children:[Object.keys(gr).map((a)=>d("span",{className:"flow-legend-item",children:d("i",{className:`flow-kind flow-kind-${a}`,children:gr[a]})},a)),d("span",{className:"flow-legend-hint",children:"点节点展开命令、字段、示例帧与注意事项"})]}),d("div",{className:"flow-chart-nodes",children:e.steps.map((a,l)=>{let i=l===t;return v("div",{className:"flow-chart-item",children:[l>0?v("div",{className:"flow-arrow","aria-hidden":"true",children:[d("span",{className:"flow-arrow-line"}),d("span",{className:"flow-arrow-head",children:"▼"}),e.steps[l-1]?.loopLabel?v("span",{className:"flow-loop-label",children:[e.steps[l-1]?.loopLabel," ↩"]}):null]}):null,v("button",{type:"button",className:`flow-node flow-node-${a.kind}${i?" selected":""}`,onClick:()=>n(i?-1:l),"aria-expanded":i,"aria-label":`${a.no} ${a.title}（${gr[a.kind]}）`,children:[d(lf,{step:a}),d("span",{className:"flow-node-caret","aria-hidden":"true",children:i?"▾":"▸"})]}),i?d("div",{className:`flow-node-detail flow-kind-border-${a.kind}`,children:d(sh,{step:a})}):null]},a.id)})})]})}function T2({flow:e}){return d("div",{className:"flow-cards",children:e.steps.map((t,n)=>v("div",{className:"flow-card-wrap",children:[n>0?v("div",{className:"flow-card-arrow","aria-hidden":"true",children:["▼",e.steps[n-1]?.loopLabel?v("span",{children:["（",e.steps[n-1]?.loopLabel," ↩）"]}):null]}):null,v("article",{className:`flow-card flow-kind-border-${t.kind}`,children:[v("div",{className:"flow-card-left",children:[d("div",{className:"flow-step-head",children:d(lf,{step:t})}),d("p",{className:"flow-card-action",children:t.action}),v("p",{className:"flow-card-pass",children:[d("b",{children:"通过条件："}),t.pass]}),v("p",{className:"flow-card-wait",children:[d("b",{children:"要等的反馈："}),t.wait]}),t.fields&&t.fields.length>0?d("span",{className:"flow-fields",children:t.fields.map((a)=>d("i",{children:a},a))}):null,t.notes&&t.notes.length>0?d("p",{className:"flow-card-note",children:t.notes.join(" ")}):null]}),v("div",{className:"flow-card-right",children:[t.commands.length>0?t.commands.map((a)=>d(rh,{cmd:a},`${t.id}-${a.code}`)):d("span",{className:"flow-none",children:"无下发命令"}),d(ih,{step:t})]})]}),d(oh,{step:t})]},t.id))})}function ah({schemeId:e}){let t=af.find((n)=>n.id===e);return v("section",{className:"flow-scheme","aria-label":t?.badge,children:[d("div",{className:"flow-scheme-head",children:d("span",{className:"flow-scheme-badge",children:t?.badge})}),Yb.map((n)=>v("div",{className:"flow-block",children:[d("h4",{className:"flow-block-title",children:n.title}),d("p",{className:"flow-block-sub",children:n.subtitle}),e==="wizard"?d(N2,{flow:n}):null,e==="chart"?d(D2,{flow:n}):null,e==="cards"?d(T2,{flow:n}):null]},n.id))]})}function ch(){let[e,t]=q(E2),n=(l)=>{t(l);try{localStorage.setItem(lh,l)}catch{}},a=[{id:"compare",label:"三种对比"},...af.map((l)=>({id:l.id,label:l.label}))];return v("div",{className:"flow-schemes",children:[v("div",{className:"flow-schemes-head",children:[d("h3",{className:"flow-schemes-title",children:"开发示例展现方案（三种，选定后保留所选）"}),d("p",{className:"flow-schemes-note",children:"两张流程图（便携式诱骗配置 / 诱骗设备配置）各做三种展现，共用同一份流程数据； 原 SVG 流程图保留在本区下方作对照。看完告诉我留哪些、删哪些即可。"}),d("div",{className:"flow-tabs",role:"tablist","aria-label":"开发示例展现方案切换",children:a.map((l)=>d("button",{type:"button",role:"tab","aria-selected":e===l.id,className:`flow-tab${e===l.id?" active":""}`,onClick:()=>n(l.id),children:l.label},l.id))})]}),e==="compare"?af.map((l)=>d(ah,{schemeId:l.id},l.id)):d(ah,{schemeId:e}),d("p",{className:"flow-original-note",children:"以下为原 SVG 流程图（对照原图，保留不删）："})]})}var $l="protocol-diff",fh=["协议区别","B2多频点","B2 4频点","B1多频点","B1 4频点","B4协议","Telnet","set sendip","set sendprot","show sendip","show sendip1","sendip","sendprot"],rf=d(ge,{children:"619 登录成功后，才周期性发送 600 心跳包到指定 IP 和端口"}),dh=v(ge,{children:["Telnet 指令配置：",d("code",{children:"set sendip"})," 指定 IP，",d("code",{children:"set sendprot"})," ","指定端口"]}),uh=v(ge,{children:[d("code",{children:"show sendip"}),"，报错试 ",d("code",{children:"show sendip1"})]});var R2=d("a",{className:"protocol-diff-cmd-link",href:"#cmd-739-53","data-md-text":"739 查询频点指令（反馈 789）",children:"739 查询频点指令"}),z2=d("a",{className:"protocol-diff-cmd-link",href:"#cmd-739-53","data-md-text":"739 查询频点指令（反馈 789）",children:"739"}),O2=v(ge,{children:["默认只上报 4 个 1 频点字段；设备类型（设备支持频点）的其它频点用"," ",R2,"主动查询"]});var G2=[{no:0,name:"B2 多频点协议",trigger:"被动触发主动上报 600 心跳包",loginOrConfig:rf,viewConfig:"无（619 登录即配置）",fields:"L1 / B1I / G1 / E1",heartbeatScope:"600 心跳包上报设备类型（设备支持频点）的所有频点信息字段"},{no:1,name:"B2 4 频点协议",trigger:"被动触发主动上报 600 心跳包",loginOrConfig:rf,viewConfig:"无（619 登录即配置）",fields:"GPS / BDS / GLO / GAL",heartbeatScope:"600 心跳包上报设备类型（设备支持频点）的所有频点信息字段"},{no:2,name:"B1 多频点协议",trigger:"主动上报 600 心跳包",loginOrConfig:dh,viewConfig:uh,fields:"GPS / BDS / GLO / GAL",heartbeatScope:"600 心跳包上报设备类型（设备支持频点）的所有频点信息字段"},{no:3,name:"B1 4 频点协议",trigger:"主动上报 600 心跳包",loginOrConfig:dh,viewConfig:uh,fields:"L1 / B1I / G1 / E1",heartbeatScope:"600 心跳包上报设备类型（设备支持频点）的所有频点信息字段"},{no:4,name:"B4 协议",trigger:"被动触发主动上报 600 心跳包",loginOrConfig:rf,viewConfig:"无（619 登录即配置）",fields:"L1 / B1I / G1 / E1",heartbeatScope:O2,current:!0}],F2=[{suffix:"L1",system:"GPS",freq:"L1",example:"sWorkStaL1",meaning:"GPS L1 工作状态字"},{suffix:"B1I",system:"BDS",freq:"B1I",example:"sWorkStaB1I",meaning:"BDS B1I 工作状态字"},{suffix:"G1",system:"GLO",freq:"G1",example:"sWorkStaG1",meaning:"GLO G1 工作状态字"},{suffix:"E1",system:"GAL",freq:"E1",example:"sWorkStaE1",meaning:"GAL E1 工作状态字"}];function M2(e){let t=document.getElementById("cmd-600-0");if(!t)return;if(t.classList.contains("hidden")){let r=document.getElementById("q");if(r)r.value="",r.dispatchEvent(new Event("input",{bubbles:!0}))}let n=t.querySelector("details.fields");if(n)n.open=!0;document.querySelectorAll("tr.freq-field-hit").forEach((r)=>r.classList.remove("freq-field-hit"));let a=Array.from(t.querySelectorAll("tr[data-search-row]:not(.remark-wide)")).find((r)=>r.querySelectorAll("td")[1]?.textContent?.trim()===e)??null,l=window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(!a){t.scrollIntoView({behavior:l?"auto":"smooth",block:"start"});return}a.classList.add("freq-field-hit");let i=a.nextElementSibling;if(i?.classList.contains("remark-wide"))i.classList.add("freq-field-hit");try{history.replaceState(null,"","#cmd-600-0")}catch{}a.scrollIntoView({behavior:l?"auto":"smooth",block:"center"})}function of({compact:e=!1}){return v("div",{className:e?"freq-field-table-block is-compact":"freq-field-table-block",children:[d(e?"h4":"h3",{className:"freq-field-table-title",children:"4 个 1 频点字段对照表"}),v("p",{className:"freq-field-table-intro",children:["后缀挂在功能名后面，如 ",d("code",{children:"sWorkSta"})," + ",d("code",{children:"L1"})," ="," ",d("code",{children:"sWorkStaL1"}),"；协议原名不变，组包仍用原名。"]}),d("div",{className:"freq-field-table-wrap",children:v("table",{className:"freq-field-table","aria-label":"4 个 1 频点字段对照表",children:[d("thead",{children:v("tr",{children:[d("th",{children:"频点后缀"}),d("th",{children:"所属系统"}),d("th",{children:"频点"}),d("th",{children:"示例字段名"}),d("th",{children:"中文含义"})]})}),d("tbody",{children:F2.map((n)=>v("tr",{children:[d("td",{"data-label":"频点后缀",children:d("code",{className:"freq-field-suffix",children:n.suffix})}),d("td",{"data-label":"所属系统",children:n.system}),d("td",{"data-label":"频点",children:n.freq}),d("td",{"data-label":"示例字段名",children:d("a",{className:"freq-field-example-link",href:"#cmd-600-0","aria-label":`跳到 600 字段 ${n.example}`,onClick:(a)=>{a.preventDefault(),M2(n.example)},children:d("code",{children:n.example})})}),d("td",{"data-label":"中文含义",children:n.meaning})]},n.suffix))})]})}),v("p",{className:"freq-field-table-note",children:["这 4 个后缀同时用于 600 上报（",d("code",{children:"sWorkStaL1"})," ","等工作状态字）和下发控制指令里的频点字段，命名规则相同。"]})]})}function ph(){return v(ge,{children:[d("h2",{children:"协议区别"}),d("p",{className:"sec-desc",children:"先分清设备是哪种协议，再看下面的命令。五种协议的区别主要在三处：600 心跳包的上报触发方式、4 个 1 频点字段的命名，和 600 心跳包上报范围。本页命令按 B4 协议。"}),d("div",{className:"protocol-diff-table-wrap",children:v("table",{className:"protocol-diff-table","aria-label":"五种协议区别对比表",children:[d("thead",{children:v("tr",{children:[d("th",{children:"协议"}),d("th",{children:"上报触发方式"}),d("th",{children:"登录 / 配置方式"}),d("th",{children:"查看配置"}),d("th",{children:"4 个 1 频点字段"}),d("th",{children:"600 心跳包上报范围"})]})}),d("tbody",{children:G2.map((e)=>v("tr",{className:e.current?"is-current":void 0,children:[v("td",{"data-label":"协议",children:[v("strong",{children:[e.no," · ",e.name]}),e.current?v(ge,{children:[" ",d("span",{className:"protocol-diff-badge",children:"本页协议"})]}):null]}),d("td",{"data-label":"上报触发方式",children:e.trigger}),d("td",{"data-label":"登录 / 配置方式",children:e.loginOrConfig}),d("td",{"data-label":"查看配置",children:e.viewConfig}),d("td",{"data-label":"4 个 1 频点字段",children:d("span",{className:"protocol-diff-fields",children:e.fields})}),d("td",{"data-label":"600 心跳包上报范围",children:e.heartbeatScope})]},e.no))})]})}),v("p",{className:"protocol-diff-conclusion",children:[d("strong",{children:"对比结论："}),"触发分两类——619 登录后被动触发（B2 多频点、B2 4 频点、B4），Telnet 配置后主动上报（B1 多频点、B1 4 频点）；600 上报上 B4 默认只报 4 个 1 频点字段、其它频点用 ",z2," 主动查询，其它协议 600 直接报全部频点。"]}),d(of,{})]})}var q2={控制下发:"下发",查询下发:"查询下发",控制反馈:"反馈",查询反馈:"查询反馈",状态上传:"上传"};function Ia(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function sf(e,t){if(!t)return Ia(e);let n=e.toLowerCase().indexOf(t.toLowerCase());if(n<0)return Ia(e);return Ia(e.slice(0,n))+"<mark>"+Ia(e.slice(n,n+t.length))+"</mark>"+Ia(e.slice(n+t.length))}function _2(e){let t=[],n=new Set;return e.querySelectorAll("tr[data-search-row]:not(.remark-wide)").forEach((a)=>{let l=a.querySelectorAll("td"),i=l[0]?.textContent?.trim()??"",r=l[1]?.textContent?.trim()??"";if(!r||n.has(r))return;n.add(r),t.push({field:r,name:i,inherited:!1})}),t}function I2(e){let t=Array.from(e.querySelectorAll("#core-list .cmd, #opt-list details.opt")),n=new Map,a=t.map((i)=>{let r=i.id,s=Number(r.split("-").pop()??-1),c=i.querySelector(".cmd-code, :scope > summary .code")?.textContent?.trim()??"",f=i.querySelector(".cmd-head h3, :scope > summary .ttl")?.textContent?.trim()??"",y=i.querySelector(":scope > summary .meta")?.textContent?.trim()??"",x=y?y.split("·")[0]?.trim()??"":c.startsWith("+")?"控制反馈":s===0?"状态上传":"控制下发",b=i.querySelector(".appl")?.textContent??"",h=[];for(let g of b.matchAll(/(便携式|信号源)?编号\s*(\d{3})/g)){let S=g[2]??"";if(S&&S!==c)h.push({code:S,label:g[1]?`${g[1]}别名 ${S}`:`别名 ${S}`})}let L=i.querySelector(".fb-badge")?.textContent?.trim()??"",N=L.startsWith("反馈：")?L.slice(3).trim():null,m=["cmd-core","cmd-query","cmd-control","cmd-feedback"].find((g)=>i.classList.contains(g))??"cmd-control",p={id:r,idx:s,code:c,title:f,titleFull:x==="查询反馈"?`${f}，命令反馈`:f,dirLabel:q2[x]??x,typeClass:m,aliases:h,feedbackCode:N,fields:_2(i),card:i,sortNum:c==="+50"?709.5:Number(c)||0};return n.set(r,p),p});for(let i of a){if(i.dirLabel!=="查询下发")continue;let r=i.card.querySelector(".fb-badge")?.getAttribute("href"),s=r?n.get(r.slice(1)):void 0;if(!s||s===i)continue;let c=new Set(i.fields.map((f)=>f.field));for(let f of s.fields)if(!c.has(f.field))i.fields.push({field:f.field,name:f.name,inherited:!0})}let l=e.querySelector(`#${$l}`);if(l)a.push({id:$l,idx:-1,code:"协议",title:"协议区别",titleFull:"协议区别",dirLabel:"章节",typeClass:"cmd-query",aliases:[],feedbackCode:null,fields:[],card:l,sortNum:-1,keywords:fh,isSection:!0});return a}function H2(e,t){let n=t.trim(),a=n.toLowerCase();if(!n)return[];let l=[];for(let i of e){let r=Number.POSITIVE_INFINITY,s="",c=null,f=(x,b="",h=null)=>{if(x<r)r=x,s=b,c=h},y=i.code.toLowerCase();if(y===a)f(0);else if(y.startsWith(a))f(1);else if(y.includes(a))f(2);for(let x of i.aliases)if(x.code===n)f(3,x.label);else if(x.code.startsWith(n))f(4,x.label);if(i.feedbackCode){if(i.feedbackCode===n)f(5,`反馈 ${i.feedbackCode}`);else if(/^\d+$/.test(n)&&i.feedbackCode.startsWith(n))f(6,`反馈 ${i.feedbackCode}`)}if(i.titleFull.toLowerCase().includes(a))f(7);if(i.keywords){let x=a.replace(/\s+/g,"");if(x.length>=2)for(let b of i.keywords){let h=b.toLowerCase().replace(/\s+/g,""),C=b===i.title?"":b;if(h===x)f(0,C);else if(h.startsWith(x))f(6,C);else if(h.includes(x))f(7,C)}}for(let x of i.fields){let b=x.field.toLowerCase(),h=-1;if(b===a||x.name===n)h=8;else if(b.startsWith(a)||x.name.startsWith(n))h=9;else if(b.includes(a)||x.name.includes(n))h=10;if(h>=0)f(h,x.inherited&&i.feedbackCode?`字段 ${x.field} · 反馈 ${i.feedbackCode}`:`字段 ${x.field}`,x)}if(r!==Number.POSITIVE_INFINITY)l.push({cmd:i,rank:r,note:s,field:c})}return l.sort((i,r)=>i.rank-r.rank||i.cmd.sortNum-r.cmd.sortNum||i.cmd.idx-r.cmd.idx),l}function mh(e){let t=e.querySelector("#q"),n=t?.closest(".search");if(!t||!n||n.querySelector(".search-suggest"))return;let a=I2(e);if(!a.length)return;let l=document.createElement("button");l.type="button",l.className="search-clear",l.textContent="×",l.title="清除搜索",l.setAttribute("aria-label","清除搜索"),l.hidden=!0,t.after(l);let i=()=>{l.hidden=t.value.length===0},r=()=>{if(!t.value)return;t.value="",t.dispatchEvent(new Event("input",{bubbles:!0}))};l.addEventListener("mousedown",(N)=>{N.preventDefault()}),l.addEventListener("click",()=>{r(),t.focus()}),i();let s=document.createElement("div");s.className="search-suggest",s.id="search-suggest",s.setAttribute("role","listbox"),s.setAttribute("aria-label","命令联想"),s.hidden=!0,n.appendChild(s),t.setAttribute("role","combobox"),t.setAttribute("aria-autocomplete","list"),t.setAttribute("aria-expanded","false"),t.setAttribute("aria-controls","search-suggest");let c=[],f=0,y=!1,x=!1,b=()=>{y=!1,s.hidden=!0,t.setAttribute("aria-expanded","false"),t.removeAttribute("aria-activedescendant")},h=()=>{s.querySelectorAll(".ss-item").forEach((m,p)=>{m.classList.toggle("active",p===f),m.setAttribute("aria-selected",p===f?"true":"false")});let N=s.querySelector(".ss-item.active");if(N)t.setAttribute("aria-activedescendant",N.id),N.scrollIntoView({block:"nearest"})},C=()=>{let N=t.value.trim();if(!N){c=[],b();return}let m=H2(a,N);if(c=m.slice(0,10),f=0,!c.length)s.innerHTML='<div class="ss-empty">无联想命令，换编号 / 名称 / 字段试试</div>';else s.innerHTML=c.map((p,g)=>{let S=p.note?`<span class="ss-note">${sf(p.note,N)}</span>`:"";return`<div class="ss-item" role="option" id="search-suggest-${g}" data-ss-index="${g}" aria-selected="${g===0}" aria-label="${Ia(`${p.cmd.code} ${p.cmd.title} ${p.cmd.dirLabel}${p.note?` ${p.note}`:""}`)}"><span class="ss-code ${p.cmd.typeClass}">${sf(p.cmd.code,N)}</span><span class="ss-main"><span class="ss-title">${sf(p.cmd.title,N)}</span>${S}</span><span class="ss-dir">${Ia(p.cmd.dirLabel)}</span></div>`}).join("")+`<div class="ss-foot">共 ${m.length} 条联想${m.length>c.length?`，显示前 ${c.length} 条`:""}`+'<span class="ss-hint">↑↓ 选择 · Enter 跳转 · Esc 关闭/清空</span></div>';y=!0,s.hidden=!1,t.setAttribute("aria-expanded","true"),h()},L=(N)=>{_a(),b();let m=document.getElementById(N.cmd.id)??N.cmd.card;if(m.classList.contains("hidden"))t.value="",t.dispatchEvent(new Event("input",{bubbles:!0})),b();let p=m;while(p){if(p.tagName==="DETAILS")p.open=!0;p=p.parentElement}let g=m.querySelector("details.fields");if(g)g.open=!0;if(e.querySelectorAll("tr.ss-field-hit").forEach((z)=>z.classList.remove("ss-field-hit")),N.field&&!N.field.inherited)m.querySelectorAll("tr[data-search-row]:not(.remark-wide)").forEach((z)=>{if(z.querySelectorAll("td")[1]?.textContent?.trim()===N.field?.field)z.classList.add("ss-field-hit")});e.querySelectorAll(".ss-jump-flash").forEach((z)=>z.classList.remove("ss-jump-flash")),m.offsetWidth,m.classList.add("ss-jump-flash"),window.setTimeout(()=>m.classList.remove("ss-jump-flash"),1800);let S=window.matchMedia("(prefers-reduced-motion: reduce)").matches;m.scrollIntoView({behavior:S?"auto":"smooth",block:"start"});try{history.replaceState(null,"",`#${N.cmd.id}`)}catch{}t.blur()};t.addEventListener("input",()=>{if(i(),!x)C()}),t.addEventListener("compositionstart",()=>{x=!0}),t.addEventListener("compositionend",()=>{x=!1,C()}),t.addEventListener("focus",()=>{if(t.value.trim()&&!y)C()}),t.addEventListener("keydown",(N)=>{if(x||N.isComposing)return;if(N.key==="ArrowDown"||N.key==="ArrowUp"){if(N.preventDefault(),!y){C();return}if(!c.length)return;let m=N.key==="ArrowDown"?1:-1;f=(f+m+c.length)%c.length,h()}else if(N.key==="Enter"){if(y&&c.length){N.preventDefault();let m=c[f]??c[0];if(m)L(m)}else if(!y&&t.value.trim())N.preventDefault(),C()}else if(N.key==="Escape"){if(y)N.preventDefault(),b();else if(t.value)N.preventDefault(),r()}}),s.addEventListener("mousedown",(N)=>{N.preventDefault()}),s.addEventListener("mouseover",(N)=>{let m=N.target.closest(".ss-item");if(!m)return;let p=Number(m.getAttribute("data-ss-index"));if(Number.isInteger(p)&&p!==f)f=p,h()}),s.addEventListener("click",(N)=>{let m=N.target.closest(".ss-item");if(!m)return;let p=c[Number(m.getAttribute("data-ss-index"))];if(p)L(p)}),document.addEventListener("mousedown",(N)=>{if(y&&!n.contains(N.target))b()})}var V2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',P2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>',U2='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="m19 12-7 7-7-7"/></svg>';function bh(e){if(e.querySelector(".scroll-nav"))return;e.querySelector("#back-to-top")?.remove();let t=new Set,n=(L)=>{if(L instanceof HTMLElement)t.add(L)},a=e;while(a)n(a),a=a.parentElement;n(document.querySelector("[data-generated-space-root]")),n(document.querySelector("[data-hatch-space-root]")),n(document.scrollingElement),n(document.documentElement),n(document.body);let l=[...t],i=document.createElement("div");i.className="scroll-nav",i.setAttribute("role","group"),i.setAttribute("aria-label","页面滚动");let r=(L,N)=>{let m=document.createElement("button");return m.type="button",m.className="scroll-nav-btn",m.setAttribute("aria-label",L),m.title=L,m.innerHTML=N,m},s=r("到顶部",P2),c=r("到底部",U2),f=r("返回上一处（刚才跳转前的位置）",V2);f.classList.add("scroll-nav-back"),f.hidden=!0,f.addEventListener("click",()=>eh()),Wb((L)=>{f.hidden=L===0}),th(),i.append(f,s,c),e.appendChild(i);let y=(L)=>({top:L.scrollTop,max:L.scrollHeight-L.clientHeight}),x=()=>{let L=Math.max(document.documentElement?.scrollHeight??0,document.body?.scrollHeight??0);return{top:window.scrollY,max:L-window.innerHeight}},b=()=>[x(),...l.map(y)].filter((L)=>L.max>2),h=()=>{let L=b();s.disabled=L.length===0||L.every((N)=>N.top<=2),c.disabled=L.length===0||L.every((N)=>N.top>=N.max-2)},C=(L)=>{let m=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth";for(let g of l){let S=Math.max(0,g.scrollHeight-g.clientHeight);g.scrollTo({top:L?S:0,behavior:m})}let p=Math.max(0,x().max);window.scrollTo({top:L?p:0,behavior:m}),window.requestAnimationFrame(h)};s.addEventListener("click",()=>C(!1)),c.addEventListener("click",()=>C(!0)),window.addEventListener("scroll",h,{passive:!0});for(let L of l)L.addEventListener("scroll",h,{passive:!0});window.addEventListener("resize",h),window.setInterval(h,500),h()}var Ha=[{code:"631",title:"查询系统版本信息",feedback:"681",builderIdx:39,frame:'FF0020631{"sSysVer":"SYSVER"}'},{code:"632",title:"查询网络配置信息",feedback:"682",builderIdx:40,frame:'FF0020632{"sNetSet":"NETSET"}'},{code:"731",title:"查询系统芯片温度",feedback:"781",builderIdx:47,frame:"FF0002731{}"},{code:"732",title:"查询接收机状态",feedback:"782",builderIdx:48,frame:"FF0002732{}"},{code:"733",title:"查询系统硬件状态",feedback:"783",builderIdx:49,frame:"FF0002733{}"},{code:"734",title:"查询天线状态",feedback:"784",builderIdx:50,frame:"FF0002734{}"},{code:"735",title:"查询垂直运动参数",feedback:"785",builderIdx:51,frame:"FF0002735{}"},{code:"736",title:"查询诱骗控制参数",feedback:"786",builderIdx:41,frame:'FF0021736{"iDevEmitRequest":1}'},{code:"737",title:"查询配置文件参数",feedback:"787",builderIdx:42,frame:'FF0022737{"iLureParmRequest":1}'},{code:"738",title:"查询接收卫星星座信息",feedback:"788",builderIdx:52,frame:"FF0002738{}"},{code:"739",title:"查询频点信息",feedback:"789",builderIdx:53,frame:'FF0020739{"iFreqInfoReqL2":1}'},{code:"740",title:"查询系统支持频点信息",feedback:"790",builderIdx:54,frame:"FF0002740{}"},{code:"741",title:"查询射频输出频点信息",feedback:"791",builderIdx:55,frame:'FF0020741{"iFreqInfoReqRF":1}'},{code:"742",title:"查询实时星历与推算星历频点信息",feedback:"792",builderIdx:56,frame:'FF0017742{"iEphInfoReq":1}'},{code:"743",title:"查询运行模式",feedback:"793",builderIdx:57,frame:"FF0002743{}"},{code:"744",title:"查询电子围栏状态信息",feedback:"794",builderIdx:58,frame:"FF0002744{}"}];function j2(e){if(typeof e==="number"&&Number.isFinite(e))return e;if(typeof e==="string"&&e.trim()!==""){let t=Number(e.trim());if(Number.isFinite(t))return t}return}function hh(e,t){let n={code:e.code,title:e.title,feedback:e.feedback,builderIdx:e.builderIdx,sentFrame:e.frame};if(t.kind==="cancelled")return null;if(t.kind==="timeout")return{...n,status:"failed",label:"失败（超时）",elapsedMs:t.elapsedMs,rawFrame:"",note:"超时未收到反馈"};if(t.kind==="error")return{...n,status:"failed",label:"失败",elapsedMs:0,rawFrame:"",note:t.note};let a=j2(t.json?.iState);if(e.code==="636"||e.feedback==="600")return{...n,status:"supported",label:"支持",iState:a,elapsedMs:t.elapsedMs,rawFrame:t.frame,note:"收到 600 心跳"};if(a===1)return{...n,status:"supported",label:"支持",iState:a,elapsedMs:t.elapsedMs,rawFrame:t.frame};if(a===2)return{...n,status:"unsupported",label:"不支持",iState:a,elapsedMs:t.elapsedMs,rawFrame:t.frame};if(a===0)return{...n,status:"failed",label:"失败",iState:a,elapsedMs:t.elapsedMs,rawFrame:t.frame};if(a===void 0)return{...n,status:"supported",label:"支持",elapsedMs:t.elapsedMs,rawFrame:t.frame,note:"反馈无 iState"};return{...n,status:"failed",label:"失败",iState:a,elapsedMs:t.elapsedMs,rawFrame:t.frame,note:`未知 iState=${a}`}}function cf(e){return{total:e.length,supported:e.filter((t)=>t.status==="supported").length,unsupported:e.filter((t)=>t.status==="unsupported").length,failed:e.filter((t)=>t.status==="failed").length}}function Zl(e){let t=cf(e);return`共 ${t.total} 条：支持 ${t.supported} 条、不支持 ${t.unsupported} 条、失败 ${t.failed} 条`}function gh(e,t){let n=["B4 协议自检结果",`设备 IP：${t.deviceIp||"—"}  本地 IP：${t.localIp||"—"}  自检时间：${t.startedAtText||"—"}${t.stateText?`  状态：${t.stateText}`:""}`,Zl(e),""];for(let a of e)n.push(`[${a.label}] ${a.code} ${a.title}  反馈 ${a.feedback}  iState ${a.iState??"—"}  耗时 ${a.elapsedMs} ms${a.note?`  ${a.note}`:""}`),n.push(`  发送帧：${a.sentFrame}`),n.push(`  反馈帧：${a.rawFrame||"（无）"}`);return n.join(`
`)}var yh=`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1900" viewBox="0 0 1600 1900">
  <defs>
    <style>
      .title{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:29px;font-weight:700;fill:#16324f}
      .subtitle{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:15px;fill:#5c6f82}
      .h{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:17px;font-weight:700;fill:#17324d}
      .t{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:14px;fill:#263746}
      .s{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:12px;fill:#4d6173}
      .code{font-family:Consolas,'Courier New',monospace;font-size:12px;fill:#253a4d}
      .step{fill:#eef6ff;stroke:#377fbe;stroke-width:2.2}
      .query{fill:#eefaf5;stroke:#2e946b;stroke-width:2.2}
      .control{fill:#fff4e7;stroke:#e5862c;stroke-width:2.2}
      .start{fill:#e9f8ed;stroke:#39965a;stroke-width:2.2}
      .stop{fill:#fff0f0;stroke:#c95050;stroke-width:2.2}
      .decision{fill:#fff9e6;stroke:#d39c25;stroke-width:2.2}
      .note{fill:#fafcfe;stroke:#8da4b8;stroke-width:1.6;stroke-dasharray:6 4}
      .line{stroke:#496276;stroke-width:2.2;fill:none;marker-end:url(#arrow)}
      .dash{stroke:#8498a9;stroke-width:1.5;fill:none;stroke-dasharray:6 4}
      .badge{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:12px;font-weight:700;fill:#fff}
      .label{font-family:'Microsoft YaHei','Noto Sans CJK SC',sans-serif;font-size:13px;font-weight:700;fill:#a15d13}
    </style>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z" fill="#496276"/></marker>
  </defs>

  <rect width="1600" height="1900" fill="#ffffff"/>
  <rect x="50" y="28" width="1500" height="78" rx="14" fill="#f3f8fc"/>
  <text x="800" y="66" class="title" text-anchor="middle">便携式诱骗配置汇总开发流程图</text>
  <text x="800" y="92" class="subtitle" text-anchor="middle">依据《导航信号源产品应用开发接口协议（B4版）》｜发信号与诱骗模式均通过 625 指令控制</text>

  <!-- Main process -->
  <rect x="560" y="135" width="300" height="58" rx="29" class="start"/>
  <text x="710" y="160" class="h" text-anchor="middle">客户端启动</text>
  <text x="710" y="180" class="s" text-anchor="middle">建立 UDP 收发与报文解析模块</text>

  <path d="M710 193 V225" class="line"/>
  <rect x="485" y="225" width="450" height="82" rx="11" class="step"/>
  <circle cx="515" cy="253" r="15" fill="#377fbe"/><text x="515" y="258" class="badge" text-anchor="middle">1</text>
  <text x="545" y="252" class="h">初始化通信</text>
  <text x="545" y="276" class="t">设备固定 UDP 端口 9099；按协议封装 UTF-8 JSON 报文</text>
  <text x="545" y="296" class="s">客户端需准备接收 IP / 端口，用于心跳与查询反馈</text>

  <path d="M710 307 V339" class="line"/>
  <rect x="485" y="339" width="450" height="78" rx="11" class="step"/>
  <circle cx="515" cy="367" r="15" fill="#377fbe"/><text x="515" y="372" class="badge" text-anchor="middle">2</text>
  <text x="545" y="365" class="h">发送 619 登录报文</text>
  <text x="545" y="389" class="t">写入接收端 IP、端口等信息，建立设备与客户端的通信关联</text>
  <text x="545" y="407" class="s">设备收到 619 后才响应后续控制指令，并开始周期上报 600</text>

  <path d="M710 417 V449" class="line"/>
  <rect x="485" y="449" width="450" height="82" rx="11" class="query"/>
  <circle cx="515" cy="477" r="15" fill="#2e946b"/><text x="515" y="482" class="badge" text-anchor="middle">3</text>
  <text x="545" y="475" class="h">接收并解析 600 心跳巡检</text>
  <text x="545" y="499" class="t">解析系统状态、时钟状态、当前位置、设备类型及频点开关状态</text>
  <text x="545" y="519" class="s">600 持续作为状态来源；按需 736 查询、解析 786 反馈补齐诱骗控制状态</text>

  <path d="M710 531 V555" class="line"/>
  <polygon points="710,555 855,615 710,675 565,615" class="decision"/>
  <text x="710" y="610" class="h" text-anchor="middle">设备是否满足配置前提？</text>
  <text x="710" y="632" class="s" text-anchor="middle">依据 600 的系统 / 时钟 / 设备状态判定</text>
  <path d="M565 615 H360 V490 H485" class="line"/>
  <text x="465" y="602" class="label">否：继续等待 600</text>
  <path d="M710 675 V710" class="line"/>
  <text x="732" y="698" class="label">是</text>

  <!-- query cards -->
  <rect x="115" y="710" width="365" height="160" rx="11" class="query"/>
  <text x="140" y="741" class="h">4A. 解析设备类型与频点信息</text>
  <text x="140" y="768" class="t">从 600 解析 iDevType，判断是否需要扩展频点查询</text>
  <text x="140" y="792" class="t">需要：发送 739、解析 789；无需：使用 600 基础频点状态</text>
  <text x="140" y="817" class="s">789 重点：iState、sWorkSta、iSatNum、aPRN、</text>
  <text x="140" y="837" class="s">iSwitch、fAtten、fDelay 及各 aFreqInfo* 数组</text>
  <rect x="140" y="848" width="78" height="19" rx="9" fill="#2e946b"/><text x="179" y="862" class="badge" text-anchor="middle">739 → 789</text>

  <rect x="525" y="710" width="370" height="160" rx="11" class="query"/>
  <text x="550" y="741" class="h">4B. 诱骗控制状态补齐</text>
  <text x="550" y="768" class="t">发送 736 通用查询（可一次请求全部状态）</text>
  <text x="550" y="792" class="t">解析 786 通用查询反馈</text>
  <text x="550" y="817" class="s">运行、发射、接收、告警、工作模式、朝向、</text>
  <text x="550" y="837" class="s">驱离方向、功率挡位、速度挡位及 iState</text>
  <rect x="550" y="848" width="78" height="19" rx="9" fill="#2e946b"/><text x="589" y="862" class="badge" text-anchor="middle">736 → 786</text>

  <rect x="940" y="710" width="370" height="160" rx="11" class="note"/>
  <text x="965" y="741" class="h">状态模型建立</text>
  <text x="965" y="768" class="t">600：设备实时健康 / 定位 / 基础频点状态</text>
  <text x="965" y="792" class="t">789：逐频点工作、卫星、开关及射频参数</text>
  <text x="965" y="816" class="t">786：诱骗设备运行、发射和模式等控制状态</text>
  <text x="965" y="842" class="s">界面状态以三类报文合并显示，并对失败/不支持提示</text>

  <path d="M710 675 V695 H300 V710" class="line"/>
  <path d="M710 675 V710" class="line"/>
  <path d="M710 675 V695 H1125 V710" class="line"/>
  <path d="M300 870 V906 H710 V924" class="line"/>
  <path d="M710 870 V924" class="line"/>
  <path d="M1125 870 V906 H710" class="line"/>

  <rect x="455" y="924" width="510" height="98" rx="11" class="control"/>
  <circle cx="485" cy="954" r="15" fill="#e5862c"/><text x="485" y="959" class="badge" text-anchor="middle">5</text>
  <text x="515" y="950" class="h">通过 625 选择功能并设置诱骗参数</text>
  <text x="515" y="975" class="t">航向诱导使用 iSwitchHeadingCtrl；诱骗模式使用 iSwitchLureCtrl</text>
  <text x="515" y="996" class="s">两者不可同时生效；速度 / 功率挡位及设备朝向同由 625 配置</text>

  <path d="M710 1022 V1052" class="line"/>
  <rect x="105" y="1052" width="325" height="130" rx="11" class="control"/>
  <text x="130" y="1081" class="h">航向诱导 / 驱离</text>
  <text x="130" y="1108" class="t">625：iSwitchHeadingCtrl = 0~360</text>
  <text x="130" y="1132" class="s">配合 iDeviceHeading 实时更新设备朝向</text>
  <text x="130" y="1155" class="s">不同时设置 iSwitchLureCtrl</text>

  <rect x="460" y="1052" width="325" height="130" rx="11" class="control"/>
  <text x="485" y="1081" class="h">圆周运动诱骗</text>
  <text x="485" y="1108" class="t">625：iSwitchLureCtrl = 2</text>
  <text x="485" y="1132" class="s">按需设置 iSwitchSpeedGear / iSwitchPowerGear</text>
  <text x="485" y="1155" class="s">相关参数以设备配置文件为准</text>

  <rect x="815" y="1052" width="325" height="130" rx="11" class="control"/>
  <text x="840" y="1081" class="h">迫降诱骗</text>
  <text x="840" y="1108" class="t">625：iSwitchLureCtrl = 3</text>
  <text x="840" y="1132" class="s">先确保配置文件中已配置禁飞区坐标</text>
  <text x="840" y="1155" class="s">速度挡位 3 为坠机档位，谨慎使用</text>

  <rect x="1170" y="1052" width="325" height="130" rx="11" class="control"/>
  <text x="1195" y="1081" class="h">压制干扰</text>
  <text x="1195" y="1108" class="t">625：iSwitchLureCtrl = 4</text>
  <text x="1195" y="1132" class="s">按实际需求选择频点与功率挡位</text>
  <text x="1195" y="1155" class="s">执行前确认授权与安全边界</text>

  <path d="M710 1022 V1035 H268 V1052" class="line"/>
  <path d="M710 1022 V1035 H622 V1052" class="line"/>
  <path d="M710 1022 V1035 H978 V1052" class="line"/>
  <path d="M710 1022 V1035 H1332 V1052" class="line"/>
  <path d="M268 1182 V1210 H710 V1230" class="line"/>
  <path d="M622 1182 V1210 H710" class="line"/>
  <path d="M978 1182 V1210 H710" class="line"/>
  <path d="M1332 1182 V1210 H710" class="line"/>

  <rect x="455" y="1230" width="510" height="84" rx="11" class="step"/>
  <circle cx="485" cy="1259" r="15" fill="#377fbe"/><text x="485" y="1264" class="badge" text-anchor="middle">6</text>
  <text x="515" y="1256" class="h">按需同步诱骗位置（601）</text>
  <text x="515" y="1280" class="t">填写 dbLon / dbLat / dbAlt；设备移动或位置变化后重新同步</text>
  <text x="515" y="1299" class="s">仅在业务需要设置诱骗位置时执行</text>

  <path d="M710 1314 V1344" class="line"/>
  <rect x="455" y="1344" width="510" height="96" rx="11" class="control"/>
  <circle cx="485" cy="1374" r="15" fill="#e5862c"/><text x="485" y="1379" class="badge" text-anchor="middle">7</text>
  <text x="515" y="1370" class="h">通过 625 发信号 / 开启发射</text>
  <text x="515" y="1395" class="t">全局开关：iSwitchEmit = 1；分频点：iSwitchEmitAsType 位图</text>
  <text x="515" y="1416" class="s">先完成步骤 5 的功能选择，再下发发射开关（协议要求）</text>

  <path d="M710 1440 V1470" class="line"/>
  <rect x="455" y="1470" width="510" height="88" rx="11" class="query"/>
  <circle cx="485" cy="1500" r="15" fill="#2e946b"/><text x="485" y="1505" class="badge" text-anchor="middle">8</text>
  <text x="515" y="1496" class="h">运行中持续监控与闭环校验</text>
  <text x="515" y="1520" class="t">持续解析 600；按需轮询 739→789 与 736→786</text>
  <text x="515" y="1539" class="s">发现告警、状态异常或反馈失败时，停止发射并提示处理</text>

  <path d="M710 1558 V1582" class="line"/>
  <polygon points="710,1582 845,1640 710,1698 575,1640" class="decision"/>
  <text x="710" y="1635" class="h" text-anchor="middle">是否结束任务？</text>
  <text x="710" y="1657" class="s" text-anchor="middle">人工结束 / 状态异常 / 安全策略触发</text>
  <path d="M575 1640 H355 V1514 H455" class="line"/>
  <text x="466" y="1625" class="label">否：继续监控</text>
  <path d="M710 1698 V1728" class="line"/>
  <text x="733" y="1720" class="label">是</text>

  <rect x="500" y="1728" width="420" height="77" rx="11" class="stop"/>
  <text x="710" y="1757" class="h" text-anchor="middle">通过 625 关闭信号发射</text>
  <text x="710" y="1781" class="t" text-anchor="middle">下发 iSwitchEmit = 0，确认 600 / 786 显示发射已关闭</text>
  <path d="M710 1805 V1830" class="line"/>
  <rect x="560" y="1830" width="300" height="45" rx="22" class="stop"/>
  <text x="710" y="1859" class="h" text-anchor="middle">结束（按需发送 620 注销）</text>

  <!-- Protocol notes -->
  <rect x="1080" y="190" width="410" height="250" rx="11" class="note"/>
  <text x="1105" y="220" class="h">报文与反馈对应关系</text>
  <text x="1105" y="250" class="t">• 619 登录后，设备周期发送 600 心跳</text>
  <text x="1105" y="278" class="t">• 739 查询频点信息，反馈命令为 789</text>
  <text x="1105" y="306" class="t">• 736 查询诱骗控制参数，反馈命令为 786</text>
  <text x="1105" y="334" class="t">• 625 同时承担模式设置与发射控制</text>
  <text x="1105" y="362" class="t">• 620 可用于注销 / 清空接收端信息</text>
  <text x="1105" y="402" class="s">接口命令、字段值、长度及校验均以 B4 协议原文为准</text>
  <path d="M935 490 H1080" class="dash"/>

  <rect x="1080" y="470" width="410" height="205" rx="11" class="note"/>
  <text x="1105" y="500" class="h">786 重点状态解析</text>
  <text x="1105" y="530" class="t">iState：0 失败 / 1 成功 / 2 不支持</text>
  <text x="1105" y="558" class="t">iDevRunRequest：初始化状态</text>
  <text x="1105" y="586" class="t">iDevEmitRequest：关闭 / 干扰发射 / 诱骗发射</text>
  <text x="1105" y="614" class="t">iDevRcvRequest、iDevWarnRequest：接收与告警</text>
  <text x="1105" y="642" class="t">iDevModeRequest、Heading、ExpelAngle、功率/速度挡位</text>
  <path d="M895 790 H1080" class="dash"/>

  <rect x="1080" y="1360" width="410" height="155" rx="11" class="note"/>
  <text x="1105" y="1390" class="h">625 关键字段</text>
  <text x="1105" y="1420" class="t">iSwitchEmit：0 关闭 / 1 开启发射</text>
  <text x="1105" y="1446" class="t">iSwitchEmitAsType：便携式产品的分频点发射位图</text>
  <text x="1105" y="1472" class="t">iSwitchLureCtrl：2 圆周 / 3 迫降 / 4 压制</text>
  <text x="1105" y="1498" class="s">航向诱导与诱骗信号模式不可同时生效</text>
  <path d="M965 1392 H1080" class="dash"/>

  <!-- legend -->
  <rect x="95" y="132" width="285" height="78" rx="10" class="note"/>
  <text x="115" y="157" class="h">图例</text>
  <rect x="115" y="170" width="20" height="13" class="step"/><text x="144" y="181" class="s">通信 / 处理</text>
  <rect x="215" y="170" width="20" height="13" class="query"/><text x="244" y="181" class="s">查询 / 解析</text>
  <rect x="115" y="190" width="20" height="13" class="control"/><text x="144" y="201" class="s">625 控制</text>
  <polygon points="255,188 268,196 255,204 242,196" class="decision"/><text x="277" y="201" class="s">判断</text>
</svg>
`;var xh=`<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1700" height="2550" viewBox="0 0 1700 2550">
  <defs>
    <style>
      .title{font-family:'Microsoft YaHei',sans-serif;font-size:30px;font-weight:bold;fill:#17324d}.sub{font-family:'Microsoft YaHei',sans-serif;font-size:15px;fill:#5c6f82}.h{font-family:'Microsoft YaHei',sans-serif;font-size:17px;font-weight:bold;fill:#18334e}.t{font-family:'Microsoft YaHei',sans-serif;font-size:14px;fill:#2d4051}.s{font-family:'Microsoft YaHei',sans-serif;font-size:12px;fill:#506579}.label{font-family:'Microsoft YaHei',sans-serif;font-size:13px;font-weight:bold;fill:#a46115}.box{fill:#eef6ff;stroke:#367fbd;stroke-width:2.2}.query{fill:#eefaf5;stroke:#2e946b;stroke-width:2.2}.control{fill:#fff4e7;stroke:#e5862c;stroke-width:2.2}.decision{fill:#fff9e5;stroke:#d39b23;stroke-width:2.2}.stop{fill:#fff0f0;stroke:#c95050;stroke-width:2.2}.note{fill:#fafcfe;stroke:#8aa3b9;stroke-width:1.6;stroke-dasharray:6 4}.line{stroke:#486276;stroke-width:2.2;fill:none;marker-end:url(#arrow)}.dash{stroke:#8196a7;stroke-width:1.5;fill:none;stroke-dasharray:6 4}
    </style>
    <marker id="arrow" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L0,6 L9,3 z" fill="#486276"/></marker>
  </defs>
  <rect width="1700" height="2150" fill="#fff"/>
  <rect x="50" y="28" width="1600" height="78" rx="14" fill="#f3f8fc"/>
  <text x="850" y="67" class="title" text-anchor="middle">诱骗配置控制平台开发流程图</text>
  <text x="850" y="93" class="sub" text-anchor="middle">依据《导航信号源产品应用开发接口协议（B4版）》｜供客户控制平台开发与联调参考</text>

  <rect x="670" y="130" width="360" height="54" rx="26" class="box"/><text x="850" y="164" class="h" text-anchor="middle">无雷达配合方式 / 上电启动</text>
  <path d="M850 184 V215" class="line"/>
  <rect x="625" y="215" width="450" height="68" rx="10" class="box"/><text x="850" y="245" class="h" text-anchor="middle">1. 初始化通信</text><text x="850" y="267" class="s" text-anchor="middle">设备固定 UDP 端口 9099；按协议封装 UTF-8 JSON 报文</text>
  <path d="M850 283 V314" class="line"/>
  <rect x="625" y="314" width="450" height="68" rx="10" class="box"/><text x="850" y="344" class="h" text-anchor="middle">2. 发送 619 登录报文</text><text x="850" y="366" class="s" text-anchor="middle">写入接收端 IP、端口等信息；设备周期上报 600</text>
  <path d="M850 382 V413" class="line"/>
  <rect x="625" y="413" width="450" height="68" rx="10" class="query"/><text x="850" y="443" class="h" text-anchor="middle">3. 接收并解析 600 心跳巡检</text><text x="850" y="465" class="s" text-anchor="middle">系统、时钟、当前位置、设备类型及频点开关状态</text>
  <path d="M850 481 V512" class="line"/>
  <rect x="625" y="512" width="450" height="68" rx="10" class="control"/><text x="850" y="542" class="h" text-anchor="middle">4. 602 关闭发射（安全初始态）</text><text x="850" y="564" class="s" text-anchor="middle">确认所有频点保持关闭后，再进入参数配置</text>
  <path d="M850 580 V611" class="line"/>
  <rect x="625" y="611" width="450" height="68" rx="10" class="query"/><text x="850" y="641" class="h" text-anchor="middle">5. 解析 600 设备类型（iDevType）</text><text x="850" y="663" class="s" text-anchor="middle">确认支持的频点与能力范围</text>
  <path d="M850 679 V704" class="line"/>
  <polygon points="850,704 1010,765 850,826 690,765" class="decision"/><text x="850" y="760" class="h" text-anchor="middle">设备是否就绪？</text><text x="850" y="782" class="s" text-anchor="middle">iOcxoSta = 3 且 iSysSta = 2</text>
  <path d="M690 765 H515 V546 H625" class="line"/><text x="525" y="750" class="label">否：继续解析 600</text>
  <path d="M850 826 V856" class="line"/><text x="874" y="845" class="label">是</text>
  <rect x="625" y="856" width="450" height="70" rx="10" class="query"/><text x="850" y="885" class="h" text-anchor="middle">6. 解析 600 设备经纬度</text><text x="850" y="908" class="s" text-anchor="middle">dbFixLon / dbFixLat / dbFixAlt</text>
  <path d="M850 926 V957" class="line"/>
  <rect x="625" y="957" width="450" height="70" rx="10" class="control"/><text x="850" y="986" class="h" text-anchor="middle">7. 601 设置设备经纬度</text><text x="850" y="1009" class="s" text-anchor="middle">同步定位位置；设备移动并重定位后重新设置</text>
  <path d="M850 1027 V1052" class="line"/>
  <polygon points="850,1052 1010,1113 850,1174 690,1113" class="decision"/><text x="850" y="1108" class="h" text-anchor="middle">星历是否有效？</text><text x="850" y="1130" class="s" text-anchor="middle">sWorkStaXXX 的 B2 = 0</text>
  <path d="M1010 1113 H1170 V546 H1075" class="line"/><rect x="1200" y="1060" width="160" height="32" rx="9" fill="#fff"/><text x="1213" y="1083" class="label">否：等待星历</text>
  <path d="M850 1174 V1204" class="line"/><text x="874" y="1193" class="label">是</text>
  <rect x="625" y="1204" width="450" height="58" rx="10" class="control"/><text x="850" y="1240" class="h" text-anchor="middle">8. 选择诱骗功能模式</text>

  <path d="M850 1262 V1292 H285 V1320" class="line"/><path d="M850 1262 V1320" class="line"/><path d="M850 1262 V1292 H1415 V1320" class="line"/>
  <rect x="185" y="1267" width="200" height="25" rx="8" fill="#fff"/><text x="285" y="1285" class="label" text-anchor="middle">定向驱离</text>
  <rect x="750" y="1267" width="200" height="25" rx="8" fill="#fff"/><text x="850" y="1285" class="label" text-anchor="middle">坠机（盘旋）</text>
  <rect x="1315" y="1267" width="200" height="25" rx="8" fill="#fff"/><text x="1415" y="1285" class="label" text-anchor="middle">禁飞区（定点位置）</text>
  <rect x="105" y="1320" width="360" height="60" rx="10" class="control"/><text x="285" y="1357" class="h" text-anchor="middle">601 设置设备经纬度</text>
  <rect x="670" y="1320" width="360" height="60" rx="10" class="control"/><text x="850" y="1357" class="h" text-anchor="middle">601 设置设备经纬度</text>
  <rect x="1235" y="1320" width="360" height="60" rx="10" class="control"/><text x="1415" y="1357" class="h" text-anchor="middle">601 设置禁飞区经纬度</text>
  <path d="M285 1380 V1408" class="line"/><path d="M850 1380 V1408" class="line"/><path d="M1415 1380 V1408" class="line"/>
  <rect x="105" y="1408" width="360" height="60" rx="10" class="control"/><text x="285" y="1445" class="h" text-anchor="middle">604 设置通道时延</text>
  <rect x="670" y="1408" width="360" height="60" rx="10" class="control"/><text x="850" y="1445" class="h" text-anchor="middle">604 设置通道时延</text>
  <rect x="1235" y="1408" width="360" height="60" rx="10" class="control"/><text x="1415" y="1445" class="h" text-anchor="middle">604 设置通道时延</text>
  <path d="M285 1468 V1496" class="line"/><path d="M850 1468 V1496" class="line"/><path d="M1415 1468 V1496" class="line"/>
  <rect x="105" y="1496" width="360" height="60" rx="10" class="control"/><text x="285" y="1533" class="h" text-anchor="middle">603 设置功率衰减</text>
  <rect x="670" y="1496" width="360" height="60" rx="10" class="control"/><text x="850" y="1533" class="h" text-anchor="middle">603 设置功率衰减</text>
  <rect x="1235" y="1496" width="360" height="60" rx="10" class="control"/><text x="1415" y="1533" class="h" text-anchor="middle">603 设置功率衰减</text>
  <path d="M285 1556 V1584" class="line"/><path d="M850 1556 V1584" class="line"/><path d="M1415 1556 V1610 H850" class="line"/>
  <rect x="105" y="1584" width="360" height="60" rx="10" class="control"/><text x="285" y="1621" class="h" text-anchor="middle">608 设置速度和方向</text>
  <rect x="670" y="1584" width="360" height="60" rx="10" class="control"/><text x="850" y="1621" class="h" text-anchor="middle">610 设置圆周运动</text>
  <path d="M285 1644 V1674 H850 V1698" class="line"/><path d="M850 1644 V1698" class="line"/>
  <rect x="595" y="1698" width="510" height="70" rx="10" class="control"/><text x="850" y="1727" class="h" text-anchor="middle">9. 602 开启所有频点发射</text><text x="850" y="1750" class="s" text-anchor="middle">按已选择模式持续运行</text>
  <path d="M850 1768 V1798" class="line"/>
  <rect x="595" y="1798" width="510" height="70" rx="10" class="query"/><text x="850" y="1827" class="h" text-anchor="middle">10. 运行中持续解析 600 状态</text><text x="850" y="1850" class="s" text-anchor="middle">监测设备、定位、星历及频点运行状态</text>
  <path d="M850 1868 V1892" class="line"/>
  <polygon points="850,1892 990,1948 850,2004 710,1948" class="decision"/><text x="850" y="1943" class="h" text-anchor="middle">诱骗是否结束？</text><text x="850" y="1964" class="s" text-anchor="middle">否：继续运行与监控</text>
  <path d="M990 1948 H1190 V1833 H1105" class="line"/><path d="M850 2004 V2032" class="line"/>
  <rect x="625" y="2032" width="450" height="58" rx="10" class="stop"/><text x="850" y="2068" class="h" text-anchor="middle">11. 602 关闭所有频点发射</text>
  <path d="M850 2090 V2110" class="line"/><rect x="700" y="2110" width="300" height="30" rx="15" class="stop"/><text x="850" y="2132" class="h" text-anchor="middle">流程结束</text>

  <rect x="1200" y="200" width="410" height="285" rx="10" class="note"/><text x="1225" y="232" class="h">状态与频点说明</text><text x="1225" y="260" class="t">600 心跳需持续解析：iSysSta、iOcxoSta、dbFixLon/Lat/Alt、</text><text x="1225" y="282" class="t">iDevType、iFreqSwitchSta 及设备基础工作状态。</text><text x="1225" y="309" class="t">基础频点：GPS-L1、BDS-B1I、GLO-G1、GAL-E1。</text><text x="1225" y="336" class="t">扩展频点：发送 739 查询，解析 789 反馈中的 iState、</text><text x="1225" y="358" class="t">sWorkSta、iSatNum、aPRN、iSwitch、fAtten、fDelay。</text><text x="1225" y="385" class="t">平台应按频点展示星历、发射开关、卫星数与异常状态。</text><text x="1225" y="416" class="s">设备未就绪或星历无效时，保持关闭发射并继续等待状态更新。</text><path d="M1075 645 H1200 V342" class="dash"/>
  <rect x="60" y="835" width="380" height="100" rx="10" class="note"/><text x="85" y="865" class="h">定位同步原则</text><text x="85" y="891" class="t">设备静止时，上电记录一次位置；</text><text x="85" y="916" class="t">设备移动时，关发射并重定位后记录新位置。</text><path d="M440 885 H625" class="dash"/>
  <rect x="50" y="2165" width="1600" height="350" rx="14" fill="#f7fafc" stroke="#8aa3b9" stroke-width="1.6" stroke-dasharray="6 4"/>
  <text x="80" y="2200" class="h">配置参数说明</text>
  <rect x="80" y="2220" width="1540" height="72" rx="10" class="note"/>
  <text x="105" y="2249" class="h">604 设置通道时延</text>
  <text x="105" y="2276" class="t">精准诱骗时，信号时延按照目标距离进行设置，其换算关系为：时延（ns）= 距离（m）×（-3.3 ns/m）</text>
  <rect x="80" y="2305" width="1540" height="105" rx="10" class="note"/>
  <text x="105" y="2334" class="h">603 设置功率衰减</text>
  <text x="105" y="2361" class="t">在不考虑环境影响的情况下，可将输出功率设置为最大（衰减设为 0 dB）；若系统接入功放，</text>
  <text x="105" y="2384" class="t">则应将衰减设置为功放允许的最小值，并确保功放始终工作在线性区域。</text>
  <rect x="80" y="2425" width="1540" height="72" rx="10" class="note"/>
  <text x="105" y="2454" class="h">610 设置圆周运动</text>
  <text x="105" y="2481" class="t">圆周运动速度越大，无人机越容易因过载或控制失稳而发生坠机。通常无人机的典型飞行速度小于 20 m/s，因此建议运动模式的速度上限不超过 30 m/s。</text>
</svg>
`;var df=["GPS-L1","BDS-B1I","GLO-G1","GAL-E1","GPS-L2","GLO-G2","GPS-L5","BDS-B2I","BDS-B3I","BDS-B1C","GAL-E5A","GAL-E5B","BDS-B2A","BDS-B2B","GAL-E6","GLO-G3","NAVIC-L5","QZSS-L1CA","QZSS-L1C","QZSS-L2C","QZSS-L5","GPS-L1C","NAVIC-S","NAVIC-L1","GLO-L1OC","GLO-L2OC","GPS-L1P","GPS-L2P"],Z2={0:"初始化完成",1:"设备准备中",2:"设备准备就绪",3:"发射中，未进入整点授时",4:"预留",5:"发射中，进入整点授时"},vh={0:"预热",1:"失锁",2:"跟踪",3:"锁定",4:"保持"},Y2=["接收机工作","接收机定位","闰秒有效","时间同步","保留","保留","保留","天线连接"],X2=[{bit:0,label:"发射诱骗信号"},{bit:1,label:"发射干扰"},{bit:2,label:"发射单载波"},{bit:7,label:"高级功能（自适应检测关闭发射）"}];function yr(e){if(e===null||!Number.isFinite(e))return"—";if(e!==0&&(Math.abs(e)<0.001||Math.abs(e)>=1e7))return e.toExponential(2);return String(Number(e.toFixed(6)))}function Sh(e){if(e===null||!Number.isFinite(e)||e<0)return"—";let t=Math.floor(e);if(t<60)return`${t} 秒`;let n=Math.floor(t/86400),a=Math.floor(t%86400/3600),l=Math.floor(t%3600/60),i=t%60;if(n>0)return`${n} 天 ${a} 时 ${l} 分 ${i} 秒`;if(a>0)return`${a} 时 ${l} 分 ${i} 秒`;return`${l} 分 ${i} 秒`}function wh(e){let t=(n,a=2)=>String(n).padStart(a,"0");return`${e.getUTCFullYear()}-${t(e.getUTCMonth()+1)}-${t(e.getUTCDate())} ${t(e.getUTCHours())}:${t(e.getUTCMinutes())}:${t(e.getUTCSeconds())}.${t(e.getUTCMilliseconds(),3)}`}function uf(e){if(typeof e==="string")return e;if(typeof e==="number"||typeof e==="boolean")return String(e);if(e===null)return"null";if(e===void 0)return"—";try{return JSON.stringify(e)??String(e)}catch{return String(e)}}function Ds(e){if(typeof e==="number")return Number.isFinite(e)?e:null;if(typeof e==="string"&&e.trim()!==""){let t=Number(e.trim());return Number.isFinite(t)?t:null}return null}function J2(e){if(/^\d{14}$/.test(e))e=`${e}000`;if(!/^\d{17}$/.test(e))return null;let t=Number(e.slice(0,4)),n=Number(e.slice(4,6)),a=Number(e.slice(6,8)),l=Number(e.slice(8,10)),i=Number(e.slice(10,12)),r=Number(e.slice(12,14)),s=Number(e.slice(14,17)),c=new Date(Date.UTC(t,n-1,a,l,i,r,s));if(c.getUTCFullYear()!==t||c.getUTCMonth()!==n-1||c.getUTCDate()!==a||c.getUTCHours()!==l||c.getUTCMinutes()!==i||c.getUTCSeconds()!==r)return null;return{utc:wh(c),beijing:wh(new Date(c.getTime()+28800000))}}function at(e){return v("div",{className:`hb-card${e.tone?` is-${e.tone}`:""}${e.wide?" wide":""}${e.span2?" span2":""}`,children:[d("span",{className:"hb-card-title",children:e.title}),d("div",{className:"hb-card-value",children:e.value}),d("span",{className:"hb-card-meta",children:e.meta})]})}var K2=new Set(["602","625"]),W2={0:"诱骗设备",1:"干扰设备",2:"诱骗+干扰设备"},Ls={0:"B2 多频点协议",1:"B2 4 频点协议",2:"B1 多频点协议",3:"B1 4 频点协议",4:"B4 协议"},Yl=(e)=>e===2||e===3,ev=(e)=>e===1||e===2,bf={L1:"GPS-L1",B1I:"BDS-B1I",G1:"GLO-G1",E1:"GAL-E1",GPS:"GPS-L1",BDS:"BDS-B1I",GLO:"GLO-G1",GAL:"GAL-E1",L2:"GPS-L2",G2:"GLO-G2",L5:"GPS-L5",B2I:"BDS-B2I",B3I:"BDS-B3I",B1C:"BDS-B1C",E5A:"GAL-E5A",E5B:"GAL-E5B",B2A:"BDS-B2A",B2B:"BDS-B2B",E6:"GAL-E6",G3:"GLO-G3",NAVICL5:"NAVIC-L5",QZSSL1CA:"QZSS-L1CA",QZSSL1C:"QZSS-L1C",QZSSL2C:"QZSS-L2C",QZSSL5:"QZSS-L5",L1C:"GPS-L1C",NAVICS:"NAVIC-S",NAVICL1:"NAVIC-L1",GLOL1OC:"GLO-L1OC",GLOL2OC:"GLO-L2OC",GPSL1P:"GPS-L1P",GPSL2P:"GPS-L2P"},tv=[{label:"GPS-L1",suffixes:["L1","GPS"]},{label:"BDS-B1I",suffixes:["B1I","BDS"]},{label:"GLO-G1",suffixes:["G1","GLO"]},{label:"GAL-E1",suffixes:["E1","GAL"]}],Ch=["sWorkSta","iSatNum","iSwitch","fAtten","fDelay"],nv=["iSysSta","sTime","sDevNum","iDevType","sARMVer","sFPGAVer","sHWVer","iFreqSwitchSta","iSysRunTime","iProtocol","fEnvTemp","sTsSyncSta","dbFixLon","dbFixLat","dbFixAlt","iOcxoSta","fTimeAccur","fOcxoVoltage","fFreqAccur","iEmitMode","iDecepMode","iTime","iPASwitch","dbSimuLon","dbSimuLat","dbSimuAlt"],av=[...nv,...Object.keys(bf).flatMap((e)=>[...Ch.map((t)=>`${t}${e}`),`a${e}PRN`])];function xr(e){return e.ip||e.sDevNum||""}function ff(e){if(!e||typeof e!=="object")return null;let t=e,n=typeof t.ip==="string"?t.ip:typeof t.sIP==="string"?t.sIP:"";if(!n)return null;let a=(i)=>typeof t[i]==="string"&&t[i]!==""?t[i]:void 0,l=(i)=>typeof t[i]==="number"?t[i]:void 0;return{ip:n,sourceIp:a("sourceIp"),sDevNum:a("sDevNum"),sMAC:a("sMAC"),sMASK:a("sMASK"),sGATEWAY:a("sGATEWAY"),sSendIP1:a("sSendIP1"),iProtocolType:Ds(t.iProtocolType)??void 0,iDevType:l("iDevType"),iNetConnectSta:l("iNetConnectSta"),sARMVer:a("sARMVer"),sFPGAVer:a("sFPGAVer")}}function lv(e){if(!e||typeof e!=="object")return null;let t=e;if(typeof t.ip!=="string"||!t.ip)return null;return{ip:t.ip,name:typeof t.name==="string"?t.name:"",netmask:typeof t.netmask==="string"?t.netmask:"",broadcast:typeof t.broadcast==="string"?t.broadcast:"",isDefault:t.isDefault===!0}}function ht(e){let t=e.trim().split(".");if(t.length!==4)return null;let n=0;for(let a of t){if(!/^\d{1,3}$/.test(a))return null;let l=Number(a);if(l>255)return null;n=n*256+l}return n}function pf(e,t,n){let a=ht(e),l=ht(t),i=ht(n);if(a===null||l===null||i===null)return!1;return(a&i)===(l&i)}function Ts(e,t){let n=ht(e),a=ht(t);if(n===null||a===null)return e;let l=n&a,i=[24,16,8,0].map((s)=>l>>>s&255),r=0;for(let s=31;s>=0;s--)if(a>>>s&1)r++;else break;return`${i.join(".")}/${r}`}function iv(e,t){let n=ht(e),a=ht(t);if(n===null||a===null)return e;let l=[24,16,8,0].map((r)=>a>>>r&255);if(l.some((r)=>r!==0&&r!==255))return Ts(e,t);let i=n&a;return[24,16,8,0].map((r,s)=>l[s]===255?String(i>>>r&255):"x").join(".")}function kh(e,t){let n=ht(e),a=ht(t);if(n===null||a===null)return"";let l=(n|~a)>>>0;return[24,16,8,0].map((i)=>l>>>i&255).join(".")}function rv(e){let t=e.split(".").map((i)=>Number.parseInt(i,10)||0),[n=0,a=0,l=0]=t;if(n!==1)return n>1;if(a!==3)return a>3;return l>=1}function Rs(e,t){let n=ht(e),a=ht(t);if(n!==null&&a!==null)return n-a;return e.localeCompare(t)}function Es(e){return[...e].sort((t,n)=>Rs(t.ip,n.ip))}var Nh="b4-device-local-ip-v1";function ov(){try{let e=JSON.parse(localStorage.getItem(Nh)||"{}");if(!e||typeof e!=="object"||Array.isArray(e))return{};let t={};for(let[n,a]of Object.entries(e))if(n&&typeof a==="string"&&a)t[n]=a;return t}catch{return{}}}function Jl(e){let t=/^FF(\d{4})(\d{3})([\s\S]*)$/.exec(e.trim());if(!t)return null;let n=null;try{let a=JSON.parse(t[3]??"");if(a&&typeof a==="object"&&!Array.isArray(a))n=a}catch{n=null}return{code:t[2]??"",body:t[3]??"",json:n}}function Ah(e){let t=e.trim();if(t)try{let a=JSON.parse(t);if(a&&typeof a==="object"&&!Array.isArray(a))return a}catch{}let n={};for(let a of av){let r=new RegExp(`["']?${a}["']?\\s*:\\s*("(?:[^"\\\\]|\\\\.)*"|'[^']*'|-?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?|true|false|null|\\[[^\\]]*\\])`).exec(e)?.[1];if(r===void 0)continue;try{n[a]=JSON.parse(r.startsWith("'")?JSON.stringify(r.slice(1,-1)):r)}catch{n[a]=r}}return n}function sv(e){let t=Jl(e);if(t?.code==="600")return{data:t.json??Ah(t.body)};let n=/^\s*FF\d{0,4}600(?=[\s{]|$)([\s\S]*)$/i.exec(e);if(!n)return null;return{data:Ah(n[1]??"")}}function Dh(e){let t="",n=!1,a=!1;for(let l of e)if(n){if(t+=l,a)a=!1;else if(l==="\\")a=!0;else if(l==='"')n=!1}else if(l==='"')n=!0,t+=l;else if(!/\s/.test(l))t+=l;return t}var Xl="帧格式应为 FF + 4 位十进制体长 + 3 位命令号 + JSON 体";function Bh(e){let t=Dh(e);if(!t)return{ok:!1,message:`请输入完整指令。${Xl}。`};if(!t.startsWith("FF"))return{ok:!1,message:`帧格式错误：必须以 FF 开头。${Xl}。`};if(t.length<9)return{ok:!1,message:`帧格式错误：帧太短（当前 ${t.length} 字符）。${Xl}。`};let n=t.slice(2,6);if(!/^\d{4}$/.test(n))return{ok:!1,message:`帧格式错误：体长必须是 4 位十进制数字，当前是「${n}」。${Xl}。`};let a=t.slice(6,9);if(!/^\d{3}$/.test(a))return{ok:!1,message:`帧格式错误：命令号必须是 3 位数字，当前是「${a}」。${Xl}。`};let l=t.slice(9);if(!l)return{ok:!1,message:`帧格式错误：缺少 JSON 体。${Xl}，例如 FF0002${a}{}。`};let i;try{i=JSON.parse(l)}catch(c){let f=c instanceof Error?c.message:String(c),y=/position (\d+)/.exec(f),x=y?Number(y[1]):null,b=x!==null?`，出错位置在 JSON 体第 ${x+1} 个字符附近：「${l.slice(Math.max(0,x-12),x+13)}」`:"";return{ok:!1,message:`JSON 体解析失败，未发送：${f}${b}。请检查 JSON 体后重试。`}}if(!i||typeof i!=="object"||Array.isArray(i))return{ok:!1,message:"JSON 体解析失败，未发送：协议体应为 JSON 对象 {…}。"};let r=new TextEncoder().encode(l).length;if(r>9999)return{ok:!1,message:`体长错误：JSON 体实际 ${r} 字节，超过 4 位体长可表示的 9999 字节，未发送。`};let s=Number(n);if(s!==r){let c=String(r).padStart(4,"0"),f=`FF${c}${a}${l}`;return{ok:!1,message:`体长错误：帧头写 ${n}，实际 JSON 体 ${r} 字节，`+`正确体长应为 ${c}，正确帧头应为 FF${c}${a}…，未发送。修正后的完整帧：`,correctedFrame:f}}return{ok:!0,frame:t,code:a,bodyBytes:r,declared:s}}function Cs(e,t){let n=JSON.stringify(t),a=new TextEncoder().encode(n).length;return`FF${String(a).padStart(4,"0")}${e}${n}`}function cv(e){let t=Jl(e);if(!t)return[e];let n=new TextEncoder().encode(t.body);if(n.length<=1200)return[e];let a=[],l=new TextDecoder;for(let i=0;i<n.length;i+=1200){let r=l.decode(n.slice(i,i+1200)),s=new TextEncoder().encode(r).length;a.push(`FF${String(s).padStart(4,"0")}${t.code}${r}`)}return a}var dv={"631":"681","632":"682","635":"685","636":"600","637":"687","638":"688","731":"781","732":"782","733":"783","734":"784","735":"785","736":"786","737":"787","738":"788","739":"789","740":"790","741":"791","742":"792","743":"793","744":"794"};function Ns(e){return dv[e]??String(Number(e)+50)}var Lh={sDevNum:"设备编号",iState:"状态",sARMVer:"ARM 版本",sFPGAVer:"FPGA 版本",fCPUUsage:"CPU 占用",iAuthInfoA:"授权信息 A",iAuthInfoF:"授权信息 F",sIP:"IP",sMAC:"MAC",sMASK:"掩码",sGATEWAY:"网关",iProtocolType:"协议类型",iDevType:"设备类型",iNetConnectSta:"网络连接状态"};function Kt(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}function mf(e){let t=new Date(e),n=new Intl.DateTimeFormat("zh-CN",{timeZone:"Asia/Shanghai",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).formatToParts(t),a=(l)=>n.find((i)=>i.type===l)?.value??"";return`${a("year")}-${a("month")}-${a("day")} ${a("hour")}:${a("minute")}:${a("second")}.${String(t.getMilliseconds()).padStart(3,"0")}`}function vr(e,t){if(!e.settle||e.settled)return;e.settled=!0,e.settle(t)}function uv(){return new Date().toLocaleTimeString("zh-CN",{hour12:!1})}function fv(){try{return JSON.parse(localStorage.getItem("b4-udp-config-v1")||"{}")}catch{return{}}}function Eh(e,t){let n=new Blob([t],{type:"text/plain;charset=utf-8"}),a=URL.createObjectURL(n),l=document.createElement("a");l.href=a,l.download=e,document.body.appendChild(l),l.click(),l.remove(),setTimeout(()=>URL.revokeObjectURL(a),4000)}function Th(){let e=I(fv()).current,[t,n]=q(e.host??""),[a,l]=q(e.port??"9099"),[i,r]=q(e.recvPort??"9098"),[s,c]=q(e.bridgePort??"8765"),[f,y]=q("off"),[x,b]=q("未登录"),[h,C]=q(null),[L,N]=q(!1),[m,p]=q([]),[g,S]=q(!1),[z,W]=q(e.fbTimeout??"3"),[O,V]=q(null),[P,Q]=q(""),[ee,Ht]=q(null),[be,Sr]=q(!1),[lt,zs]=q([]),[Kl,wr]=q("supported"),[kr,Os]=q(!1),[Va,Pa]=q(null),[hf,Gs]=q(""),[Wl,Ar]=q(null),[gf,yf]=q(""),[zh,Oh]=q(()=>{try{return localStorage.getItem("b4-bridge-downloaded")==="1"}catch{return!1}}),[Nn,Fs]=q({status:"loading",info:null}),[Gh,Ms]=q(!1),[Fh,xf]=q(!1),[Dn,oa]=q(""),[qs,_s]=q(!1),[vf,Ua]=q(""),[Mh,Is]=q(""),[Vt,Br]=q([]),[ja,ei]=q(""),[Lr,Qa]=q(!1),[Er,$a]=q(!1),[ti,qh]=q([]),[sa,_h]=q(e.selectedLocalIp??""),[Sf,wf]=q(!1),[kf,Af]=q(!1),[Bf,ni]=q(!1),[ai,li]=q(ov),[Oe,Cr]=q(null),[Ih,Lf]=q(!1),[Hh,Vh]=q(0),[Hs,Ph]=q(null),[Ef,Uh]=q(null),[Cf,jh]=q(null),[Nf,Qh]=q(null),Df=I(null),Tf=I(!1),Rf=I(null),zf=I(0),$e=I(null),Wt=I(!1),Ge=I(""),Za=I(""),Pt=I(""),Nr=I(null),gt=I(new Map),Ya=I(new Map),ca=I(3),Ve=I("off"),Of=I("off"),Vs=I(!1),Gf=I(g),Ps=I(null),Ff=I(()=>{}),Ze=I(!1),Fe=I(0),Dr=I(null),Mf=I(""),Tr=I(null),Rr=I(null),it=I(null),Xa=I(null),en=I(""),yt=I(void 0),Ja=I([]),Ne=I(e.selectedLocalIp??""),ii=I(!1),xt=I(ai),vt=I([]),Us=I([]),qf=I(!1),_f=I(!1),zr=I(null),tn=I(0),Tn=I(!1),da=I([]),Ut=I(0),js=I(0),If=I(t),Qs=I(a),ri=I(i),Hf=I(0),Or=I({port:0,at:0});vt.current=Vt,Ve.current=f,If.current=t,Qs.current=a,ri.current=i,da.current=lt,Tn.current=be,Ft(()=>{if(Of.current==="on"&&f==="off")N(!1);Of.current=f},[f]),Ze.current=qs,Gf.current=g,ca.current=Math.min(30,Math.max(1,Number(z)||3));let G=Gt((o,u)=>{zf.current+=1;let w={id:zf.current,time:uv(),dir:o,text:u};p((A)=>[...A.slice(-499),w])},[]),U=Gt((o)=>{if(yf(o),Ps.current)window.clearTimeout(Ps.current);Ps.current=window.setTimeout(()=>yf(""),4200)},[]),$s=Gt(()=>{if(Rr.current)return Rr.current;Fs({status:"loading",info:null}),Tr.current=null;let o=(async()=>{try{let u=await $b();return Tr.current=u,Fs({status:"ready",info:u}),u}catch{return Tr.current=null,Fs({status:"error",info:null}),null}finally{Rr.current=null}})();return Rr.current=o,o},[]);Ft(()=>{$s()},[$s]),Ft(()=>{try{localStorage.setItem("b4-udp-config-v1",JSON.stringify({host:t,port:a,recvPort:i,bridgePort:s,fbTimeout:z,selectedLocalIp:sa}))}catch{}},[t,a,i,s,z,sa]),Ft(()=>{try{localStorage.setItem(Nh,JSON.stringify(ai))}catch{}},[ai]),Ft(()=>{let o=window.setInterval(()=>Vh((u)=>u+1),1000);return()=>window.clearInterval(o)},[]),Ft(()=>{let o=Rf.current;if(o)o.scrollTop=o.scrollHeight},[m]);let Zs=Gt((o)=>{Br((u)=>{let w=xr(o),A=u.findIndex((R)=>xr(R)===w);if(A<0)return Es([...u,o]);let E=u[A];if(!E)return Es([...u,o]);let T=[...u];return T[A]={...E,...o},Es(T)})},[]),rt=Gt((o,u,w)=>{let A=Ya.current.get(o);if(!A)return;A.kind=u,A.frame=w?.frame??"";let E=u==="idle"?"未发送":u==="waiting"?"等待中":u==="timeout"?"超时":u==="failed"?"已收到（失败）":u==="warn"?"已收到（不支持）":"已收到",T="";if(u==="idle")T=`<p class="live-fb-status">${Ve.current==="on"?"已连接，尚未发送":"请先连接设备"}</p>`;else if(u==="waiting")T=`<p class="live-fb-status">等待反馈…已发送 ${Kt(w?.code??"")}，期望反馈 ${Kt(w?.expected??"")}（${w?.waitSec??3} 秒超时）</p>`;else if(u==="timeout")T=`<p class="live-fb-status">${Kt(w?.note??`超时未收到反馈（已等 ${w?.waitSec??3} 秒）：发送 ${w?.code??""}，期望反馈 ${w?.expected??""}`)}</p>`;else{let R=w?.recvAt??Date.now(),F=Math.max(0,R-(w?.sentAt??R));T=`<p class="live-fb-meta">反馈时间 ${mf(R)} 北京时间 · 耗时 ${F} ms · `+`${Kt(w?.code??"")} → ${Kt(w?.expected??"")}${w?.late?" · 超时后收到":""}</p>`;let B=w?.json??null;if(B){let ie=Object.entries(B),ye=ie.slice(0,24).map(([_,J])=>{if(_==="iState"&&typeof J==="number")return`<span class="live-fb-chip ${J===1?"istate-ok":J===0?"istate-fail":"istate-warn"}">iState 状态：${J} ${J===1?"成功":J===0?"失败":"不支持"}</span>`;let ke=typeof J==="string"?J:J===null?"null":typeof J==="object"?JSON.stringify(J):String(J);if(ke.length>90)ke=`${ke.slice(0,90)}…`;let je=Lh[_]?` ${Lh[_]}`:"";return`<span class="live-fb-chip">${Kt(_)}${Kt(je)}：${Kt(ke)}</span>`});if(ie.length>24)ye.push(`<span class="live-fb-chip">等 ${ie.length} 个字段，见原始帧</span>`);if(ye.length)T+=`<div class="live-fb-fields">${ye.join("")}</div>`}let D=w?.frame??"",M=D.slice(6,9),le=new TextEncoder().encode(D).length,te=A.root.querySelector(".live-fb-fold")?.hasAttribute("open");T+=`<details class="live-fb-fold"${te?" open":""}>`+`<summary>原始帧${M?` · ${Kt(M)}`:""} · ${le} 字节</summary>`+`<code class="live-fb-frame">${Kt(D)}</code></details>`}A.root.className=`live-fb is-${u}`,A.root.innerHTML='<div class="live-fb-head"><span class="live-fb-title">实时反馈</span>'+`<span class="live-fb-tag">${E}</span>`+(A.frame?'<button type="button" class="copy-btn live-fb-copy" aria-label="复制实时反馈帧">复制</button>':"")+`</div>${T}`},[]),$h=Gt((o,u)=>{let w=Jl(o),A=u.split(":")[0]?.trim()??"";if(Ze.current&&w&&(w.code==="682"||w.code==="681")&&w.json){let B=ff({...w.json,ip:typeof w.json.sIP==="string"?w.json.sIP:A,sourceIp:A});if(B)Zs(B);return}let E=sv(o),T=Wt.current&&!!Ge.current&&A===Ge.current,R=!!E&&Ve.current==="off"&&Yl(yt.current)&&!!en.current&&A===en.current;if(!T&&!R)return;if(E){if(!Vs.current)Vs.current=!0,N(!0);if(C({at:Date.now(),raw:o,data:E.data,sourceIp:A}),Gf.current)G("rx",o)}else if(!w){G("rx",`${u?`${u} `:""}${o}`);return}else{let B=w.json?.iState,D=typeof B==="number"?`（iState=${B} ${B===1?"成功":B===0?"失败":"不支持"}）`:"";G("rx",`${o}${D}`)}if(!T||!w)return;let F=gt.current.get(w.code);if(F){if(F.timer)window.clearTimeout(F.timer);gt.current.delete(w.code);let B=Date.now(),D=Math.max(0,B-F.sentAt),M=w.json?.iState;if(F.builderIdx)rt(F.builderIdx,M===0?"failed":M===2?"warn":"ok",{code:F.code,expected:w.code,sentAt:F.sentAt,recvAt:B,frame:o,json:w.json,late:F.timedOut});if(F.source==="custom")Ht({kind:M===0?"failed":M===2?"warn":"ok",code:F.code,expected:w.code,sentAt:F.sentAt,waitSec:F.waitSec,recvAt:B,iState:typeof M==="number"?M:void 0,late:F.timedOut});if(G("sys",`发送 ${F.code} → 收到 ${w.code}${typeof M==="number"?`，iState=${M}`:""}，耗时 ${D} ms${F.timedOut?"（超时后收到）":""}`),F.source==="selfcheck")vr(F,{kind:"feedback",frame:o,json:w.json,elapsedMs:D,recvAt:B});else U(`收到反馈 ${w.code}`)}},[G,rt,U,Zs]),Vf=Gt((o,u,w,A,E)=>{let T=Ns(o),R=gt.current.get(T);if(R){if(R.timer)window.clearTimeout(R.timer);if(R.builderIdx&&R.builderIdx!==u&&!R.timedOut)rt(R.builderIdx,"timeout",{code:R.code,expected:T,waitSec:R.waitSec,note:`未收到反馈（已被新的 ${o} 发送取代）`});if(R.source==="custom"&&A!=="custom"&&!R.timedOut)Ht({kind:"timeout",code:R.code,expected:T,sentAt:R.sentAt,waitSec:R.waitSec,note:`未收到反馈（已被新的 ${o} 发送取代）`});if(R.source==="selfcheck"&&!R.timedOut)vr(R,{kind:"cancelled",note:`已被新的 ${o} 发送取代`})}let F=ca.current,B={code:o,expected:T,builderIdx:u,source:A,sentAt:w,waitSec:F,timer:null,timedOut:!1,settle:E};return B.timer=window.setTimeout(()=>{if(B.timedOut=!0,u)rt(u,"timeout",{code:o,expected:T,waitSec:F});if(A==="custom")Ht({kind:"timeout",code:o,expected:T,sentAt:w,waitSec:F});if(G("err",`超时未收到反馈：发送 ${o} → 期望 ${T}，已等 ${F} 秒`),A==="selfcheck"){if(vr(B,{kind:"timeout",elapsedMs:Math.max(0,Date.now()-w)}),gt.current.get(T)===B)gt.current.delete(T);return}U(`超时未收到反馈（期望 ${T}）`),B.timer=window.setTimeout(()=>{if(gt.current.get(T)===B)gt.current.delete(T)},30000)},F*1000),gt.current.set(T,B),T},[G,rt,U]),Gr=Gt((o,u=null,w,A)=>{let E=Jl(o);if(!E){U("帧格式不符，未发送"),G("err",`帧格式不符，未发送：${o}`),A?.({kind:"error",note:"帧格式不符，未发送"});return}if(Ve.current!=="on"){if(U("未连接设备，请先在顶部 UDP 客户端连接"),A?.({kind:"error",note:"未连接设备，帧未发出"}),w==="custom")Ht({kind:"error",code:E.code,expected:Ns(E.code),sentAt:Date.now(),waitSec:ca.current,note:"未连接设备，帧未发出，请先连接设备"});return}let T=cv(o),R=$e.current;if(!R||R.readyState!==WebSocket.OPEN){if(G("err","桥接连接已断开，帧未发出"),U("桥接已断开，帧未发出"),A?.({kind:"error",note:"桥接连接已断开，帧未发出"}),w==="custom")Ht({kind:"error",code:E.code,expected:Ns(E.code),sentAt:Date.now(),waitSec:ca.current,note:"桥接连接已断开，帧未发出"});return}if(T.length>1)G("sys",`协议体超过 1200 字节，按协议拆成 ${T.length} 包发送`);for(let D of T)G("tx",D);let F=Date.now(),B=Vf(E.code,u,F,w,A);if(u)rt(u,"waiting",{code:E.code,expected:B,waitSec:ca.current});if(w==="custom")Ht({kind:"waiting",code:E.code,expected:B,sentAt:F,waitSec:ca.current});for(let D of T)R.send(JSON.stringify({type:"send",frame:D}));if(w!=="selfcheck")U(`已发送 ${E.code}，等待反馈 ${B}`)},[G,Vf,rt,U]),Pf=Gt((o,u=null,w)=>{let A=Jl(o);if(A&&K2.has(A.code)){V({frame:o,builderIdx:u,source:w});return}Gr(o,u,w)},[Gr]);Ff.current=Pf,Ft(()=>{if(Tf.current)return;Tf.current=!0;let o=document.createElement("style");o.textContent=Vb,document.head.appendChild(o);try{let _=JSON.parse(localStorage.getItem("b4-sidebar-state-v1")||"{}");if(window.__b4SidebarState=_,_.collapsed)document.documentElement.classList.add("sidebar-collapsed")}catch{window.__b4SidebarState={}}let u=Df.current;if(!u)return;let w=`data:image/svg+xml;utf8,${encodeURIComponent(yh)}`,A=`data:image/svg+xml;utf8,${encodeURIComponent(xh)}`;u.innerHTML=Pb.split("/static/b4/assets/example-portable-625-flow.svg").join(w).split("/static/b4/assets/example-control-platform-flow.svg").join(A);let E=u.querySelector(".wrap"),T=E?.querySelector(".bar");if(E&&T)E.insertBefore(T,E.firstChild);let R=document.createElement("div");if(R.id="udp-client",E)E.insertBefore(R,E.querySelector("header"));Ph(R);let F=u.querySelector("#access");if(F){let _=document.createElement("section");_.id=$l,_.className="protocol-diff",F.after(_),jh(_);let J=u.querySelector('.side-group[data-group="access"] .side-group-body');if(J){let ke=document.createElement("a");ke.className="side-link",ke.href=`#${$l}`;let je=document.createElement("span");je.className="side-name",je.textContent="协议区别",ke.appendChild(je),J.appendChild(ke)}}let B=document.createElement("script");B.textContent=Ub,document.body.appendChild(B);let D=u.querySelector("#examples .appendix-body");if(D){let _=document.createElement("div");_.id="flow-schemes-host",_.setAttribute("data-md-exclude",""),D.insertBefore(_,D.firstChild),Uh(_);let J=u.querySelector("#examples > summary");if(J)J.textContent="开发示例：三种展现方案 + 原流程图（2 张）";let ke=u.querySelector('a.side-link[href="#examples"] .side-name');if(ke)ke.textContent="开发示例（三种方案）"}let M=u.querySelector("#cmd-600-0 .bitmap-readonly"),le=u.querySelector("#cmd-600-0 details.fields"),te=M??le;if(te){let _=document.createElement("div");_.className="freq-field-600-host",te.before(_),Qh(_)}u.querySelectorAll("#core-list .cmd").forEach((_)=>{let J=_.querySelector(".cmd-code")?.textContent?.trim()??"";_.classList.add(J.startsWith("+")?"cmd-feedback":"cmd-core")}),u.querySelectorAll("details.opt").forEach((_)=>{let J=_.querySelector(":scope > summary .meta")?.textContent??"";_.classList.add(J.startsWith("查询下发")?"cmd-query":J.startsWith("查询反馈")||J.startsWith("控制反馈")?"cmd-feedback":"cmd-control")}),mh(u),bh(u);let ie=()=>{let _=document.createElement("button");return _.type="button",_.className="copy-btn udp-send-btn",_.textContent="发送到设备（先连接）",_.title="先在顶部 UDP 客户端连接设备",_.disabled=!0,_};u.querySelectorAll(".builder .builder-copy-code").forEach((_)=>{_.after(ie())});let ye=u.querySelector("#b-copy");if(ye)ye.after(ie());u.querySelectorAll(".builder .feedback-example").forEach((_)=>{let J=_.closest(".builder")?.getAttribute("data-builder");if(!J)return;let ke=_.querySelector(".fb-label");if(ke&&!_.querySelector(".fb-example-tag")){let On=document.createElement("span");On.className="fb-example-tag",On.textContent="示例",ke.after(On)}let je=document.createElement("div");je.className="live-fb is-idle",je.setAttribute("aria-live","polite"),je.dataset.builderIdx=J,_.before(je),Ya.current.set(J,{root:je,kind:"idle",frame:""}),rt(J,"idle")}),u.addEventListener("click",(_)=>{let J=_.target,ke=J.closest(".live-fb-copy");if(ke){let yp=ke.closest(".live-fb")?.getAttribute("data-builder-idx"),xp=yp?Ya.current.get(yp)?.frame??"":"";if(xp)navigator.clipboard?.writeText(xp).then(()=>U("已复制实时反馈帧")).catch(()=>U("复制失败"));return}let je=J.closest(".udp-send-btn");if(!je||je.disabled)return;let On=je.closest(".builder"),gp=(On?On.querySelector(".builder-out"):u.querySelector("#b-out"))?.textContent?.trim()??"";if(!gp){U("组包区暂无有效帧（检查字段值）");return}Ff.current(gp,On?.getAttribute("data-builder")??null)})},[rt,U]),Ft(()=>{document.querySelectorAll(".udp-send-btn").forEach((o)=>{o.disabled=f!=="on"||be,o.textContent=f==="on"?"发送到设备":"发送到设备（先连接）",o.title=be?"协议自检中，请先停止自检":f==="on"?"把组包区当前帧发送到设备":"先在顶部 UDP 客户端连接设备"}),Ya.current.forEach((o,u)=>{if(o.kind==="idle")rt(u,"idle")})},[f,Hs,rt,be]);let oi=()=>{if(Nr.current)window.clearInterval(Nr.current),Nr.current=null},Ys=()=>{gt.current.forEach((o)=>{if(o.timer)window.clearTimeout(o.timer);if(o.builderIdx&&!o.timedOut&&Ya.current.get(o.builderIdx)?.kind==="waiting")rt(o.builderIdx,"timeout",{code:o.code,expected:o.expected,waitSec:o.waitSec,note:`连接已断开，未收到反馈：发送 ${o.code}，期望反馈 ${o.expected}`});if(o.source==="custom"&&!o.timedOut)Ht({kind:"timeout",code:o.code,expected:o.expected,sentAt:o.sentAt,waitSec:o.waitSec,note:`连接已断开，未收到反馈：发送 ${o.code}，期望反馈 ${o.expected}`});if(o.source==="selfcheck"&&!o.timedOut)vr(o,{kind:"cancelled",note:"连接已断开"})}),gt.current.clear()},nn=(o=!1)=>{if(Vs.current=!1,C(null),Ht(null),o)G("sys","已断开，清空心跳显示")},Xs=(o)=>{let u=$e.current,w=Ge.current||If.current.trim();if(!u||u.readyState!==WebSocket.OPEN||!w)return!1;return oi(),Xa.current={host:w,port:Qs.current,recvPort:o,protocolType:yt.current},u.send(JSON.stringify({type:"connect",host:w,port:Number(Qs.current)||9099,recvPort:Number(o)||9098,localIp:Ne.current,...yt.current!==void 0?{iProtocolType:yt.current}:{}})),!0},Uf=()=>{if(Ve.current!=="on")return;let o=Number(ri.current);if(!Number.isInteger(o)||o<1||o>65535){if(U("接收端口无效，请输入 1–65535 的端口号"),G("err",`接收端口「${ri.current}」无效，未改动实际监听端口`),Ut.current)r(String(Ut.current));return}if(o===Ut.current)return;let u=Date.now();if(Or.current.port===o&&u-Or.current.at<3000)return;if(Or.current={port:o,at:u},!Xs(String(o))){U("桥接已断开，接收端口未生效，请重新连接"),G("err","改接收端口失败：桥接连接已断开，请重新连接");return}b(`接收端口已改为 ${o}，正在重新绑定并重发 619 登录…`),G("sys",`接收端口已改为 ${o}，已让桥接重绑该端口，ready 后自动重发 619（iPort=${o}）`)},jf=(o)=>{gt.current.forEach((u,w)=>{if(u.source!=="selfcheck")return;if(u.timer)window.clearTimeout(u.timer);if(gt.current.delete(w),u.builderIdx&&Ya.current.get(u.builderIdx)?.kind==="waiting")rt(u.builderIdx,"timeout",{code:u.code,expected:u.expected,waitSec:u.waitSec,note:`${o}，未收到反馈：发送 ${u.code}，期望反馈 ${u.expected}`});vr(u,{kind:"cancelled",note:o})})},Ka=()=>{tn.current+=1,jf("协议自检已取消"),Tn.current=!1,Sr(!1),da.current=[],zs([]),wr("supported"),Os(!1),Pa(null),Gs(""),Ar(null)},Zh=()=>{if(!Tn.current)return;tn.current+=1,jf("已停止自检"),Tn.current=!1,Sr(!1),Pa(null),Gs("已停止自检，以下为已完成结果。"),Ar((o)=>o?{...o,stateText:"已停止"}:o),G("sys",`协议自检已停止，已完成 ${da.current.length} 条：${Zl(da.current)}`),U("已停止自检")},Yh=async()=>{if(Tn.current)return;if(Ve.current!=="on"){U("未连接设备，请先连接后再协议自检");return}let o=$e.current;if(!o||o.readyState!==WebSocket.OPEN){U("桥接已断开，请先连接设备"),G("err","协议自检未启动：桥接连接已断开");return}let u=tn.current+1;tn.current=u,Tn.current=!0,Sr(!0),da.current=[],zs([]),wr("supported"),Os(!1),Gs(""),Ar({deviceIp:Ge.current,localIp:Pt.current||Ne.current,startedAtText:`${mf(Date.now())} 北京时间`,stateText:"自检中"}),Pa({done:0,total:Ha.length,code:"",title:"准备中"}),G("sys",`协议自检开始：只发查询类命令 ${Ha.map((A)=>A.code).join("、")}，逐条等反馈（超时 ${ca.current} 秒），不发设置/发射/升级命令`);let w=[];try{if(Yl(yt.current))G("sys","协议自检：B1 协议主动上报 600，不发 619 登录");else if(Za.current)G("sys","协议自检：已登录，跳过 619");else{let A=Pt.current||Ne.current;if(!A){G("err","协议自检未启动：本地 IP 未知，无法发 619 登录，请先刷新本地 IP"),U("本地 IP 未知，请先刷新本地 IP");return}let E=Cs("619",{sIP:A,iPort:Ut.current||Number(i)||9098});if(Za.current=E,b(`已发 619 登录（sIP=${A}，iPort=${Ut.current||Number(i)||9098}），等待 600 心跳`),G("tx",E),o.send(JSON.stringify({type:"send",frame:E})),await new Promise((T)=>window.setTimeout(T,500)),tn.current!==u)return}for(let A=0;A<Ha.length;A++){let E=Ha[A];if(!E)continue;if(tn.current!==u)return;if(Ve.current!=="on")return;Pa({done:A,total:Ha.length,code:E.code,title:E.title});let T=await new Promise((F)=>{Gr(E.frame,String(E.builderIdx),"selfcheck",F)});if(tn.current!==u)return;let R=hh(E,T);if(!R)return;w.push(R),da.current=[...w],zs([...w]),Pa({done:A+1,total:Ha.length,code:E.code,title:E.title})}if(tn.current!==u)return;Ar((A)=>A?{...A,stateText:"自检完成"}:A),G("sys",`协议自检完成：${Zl(w)}`),U(`协议自检完成：${Zl(w)}`)}finally{if(tn.current===u)Tn.current=!1,Sr(!1),Pa(null)}},Qf=()=>gh(da.current,{deviceIp:Wl?.deviceIp??Ge.current,localIp:Wl?.localIp??(Pt.current||Ne.current),startedAtText:Wl?.startedAtText??"",stateText:Tn.current?"自检中（未完成）":Wl?.stateText??""}),Xh=async()=>{try{await navigator.clipboard.writeText(Qf()),U("自检结果已复制")}catch{U("复制失败，请用导出 .txt")}},Jh=()=>{Eh(`b4-protocol-selfcheck-${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.txt`,Qf()),U("自检结果已导出")},Kh=(o,u)=>{let w=`cmd-${o.code}-${o.builderIdx}`;if(window.location.hash!==`#${w}`)return;u.preventDefault();let A=document.getElementById(w);if(!A)return;if(A.classList.contains("hidden")){let R=document.getElementById("q");if(R)R.value="",R.dispatchEvent(new Event("input",{bubbles:!0}))}let E=A;while(E){if(E.tagName==="DETAILS")E.open=!0;E=E.parentElement}let T=A.querySelector("details.fields");if(T)T.open=!0;A.scrollIntoView({behavior:"smooth",block:"start"})},Js=()=>{if(Dr.current)window.clearTimeout(Dr.current),Dr.current=null},Rn=(o,u)=>{Js(),Ze.current=!1,_s(!1),Is(o),Ua(u)},Fr=(o)=>{if(!o.multi)return;let u=$e.current;if(!u||u.readyState!==WebSocket.OPEN)return;if(o.connected)Xa.current=o.connected,u.send(JSON.stringify({type:"connect",host:o.connected.host,port:Number(o.connected.port)||9099,recvPort:Number(o.connected.recvPort)||9098,localIp:o.selectedLocalIp,...o.connected.protocolType!==void 0?{iProtocolType:o.connected.protocolType}:{}})),G("sys",`逐网段搜索结束，已恢复本地 IP ${o.selectedLocalIp} 并重新连接设备 ${o.connected.host}`);else if(o.selectedLocalIp)u.send(JSON.stringify({type:"setLocalIp",localIp:o.selectedLocalIp}))},$f=(o)=>{let u=o.rounds[o.index],w=$e.current;if(!u||!w||w.readyState!==WebSocket.OPEN)return;let A=o.multi?1500:5000;w.send(JSON.stringify({type:"search",searchId:o.seq,timeoutMs:A,localIp:u.localIp,interfaceName:o.interfaceName,interfaceLocalIps:o.multi?[u.localIp]:o.interfaceLocalIps,searchScope:"interface"})),Ua(o.multi?`正在搜索此网卡所有网段：第 ${o.index+1}/${o.rounds.length} 个网段 ${u.label}（本地 IP ${u.localIp}），已发现 ${vt.current.length} 台…`:`正在搜索…已在${o.interfaceName||"所选网口"}向 UDP 9999 广播 632，搜索此网卡上所有网段的设备，等待 682 反馈（5 秒）`),Js(),Dr.current=window.setTimeout(()=>{if(Fe.current===o.seq&&Ze.current)Fe.current+=1,it.current=null,Rn("error","搜索超时未收到桥接完成消息：桥接可能版本过旧，请点上方按钮重新下载独立桥接 exe 并双击运行后重试"),G("err","广播搜索超时未收到桥接完成消息"),Fr(o)},A+2500)},Ks=()=>{Lf(!0),window.setTimeout(()=>Lf(!1),2600),document.getElementById("udp-download")?.scrollIntoView({behavior:"smooth",block:"center"})},Wa=(o)=>{let u=$e.current;if(u&&u.readyState===WebSocket.OPEN)return u.send(JSON.stringify(o)),!0;return!1},Mr=(o)=>{Ne.current=o,_h(o)},Zf=()=>{let o=Us.current;Us.current=[],o.forEach((u)=>u())},Yf=(o)=>{if(ii.current)return Promise.resolve();return new Promise((u)=>{let w=window.setTimeout(u,o);Us.current.push(()=>{window.clearTimeout(w),u()})})},Wh=(o)=>o.find((u)=>u.isDefault)?.ip??o[0]?.ip??"",si=(o,u)=>{if(!Array.isArray(o.localIps)){if(Af(!0),ii.current=!0,wf(!0),ni(!1),!qf.current){qf.current=!0;let R=Tr.current;G("err",`当前桥接版本旧，不支持选择本地 IP，请点上方按钮重新下载独立桥接 exe${R?` v${R.version}`:""} 覆盖旧版后重启桥接`)}Zf();return}Af(!1);let w=o.localIps.map(lv).filter((R)=>R!==null);Ja.current=w,qh(w),ii.current=!0,wf(!0),ni(!1);let A=typeof o.selectedLocalIp==="string"?o.selectedLocalIp:"",E=A&&w.some((R)=>R.ip===A)?A:Wh(w),T=Ne.current;if(u?.fromChange)Mr(A||E);else if(T&&w.some((R)=>R.ip===T)){if(Mr(T),A&&A!==T&&Ve.current==="off")Wa({type:"setLocalIp",localIp:T})}else{if(T&&w.length>0)G("err",`上次保存的本地 IP ${T} 已不存在，已改用默认 ${E}`),U(`上次保存的本地 IP 已不存在，已改用默认 ${E}`);Mr(E)}if(o.mappings&&typeof o.mappings==="object"&&!Array.isArray(o.mappings)){let R={};for(let[B,D]of Object.entries(o.mappings))if(B&&typeof D==="string"&&D)R[B]=D;let F={...xt.current,...R};xt.current=F,li(F);for(let[B,D]of Object.entries(xt.current))if(!(B in R))Wa({type:"saveMapping",device:B,localIp:D})}Zf()},Ws=(o,u)=>{if(!o||!u)return;if(xt.current[o]!==u){let w={...xt.current,[o]:u};xt.current=w,li(w)}Wa({type:"saveMapping",device:o,localIp:u})},eg=(o)=>{let u={...xt.current};delete u[o],xt.current=u,li(u),Wa({type:"deleteMapping",device:o}),G("sys",`已删除对应关系：${o}`)},tg=()=>{xt.current={},li({}),Wa({type:"clearMappings"}),G("sys","已清空全部设备→本地 IP 对应关系")},ec=(o)=>vt.current.find((u)=>u.ip===o)?.sDevNum||o,ng=(o)=>{for(let u of o)if(u&&xt.current[u])return xt.current[u]??"";return""},ag=(o)=>{let u=Ne.current;if(!u||ht(o.ip)===null)return null;let w=Ja.current.find((F)=>F.ip===u),A=w?.netmask||"255.255.255.0";if(pf(u,o.ip,A))return null;let E=ng([o.sDevNum,o.ip]),R=Ja.current.filter((F)=>F.ip!==u&&pf(F.ip,o.ip,F.netmask||"255.255.255.0")).sort((F,B)=>{let D=(M)=>w?.name&&M.name===w.name?0:1;return D(F)-D(B)||(F.ip===E?0:1)-(B.ip===E?0:1)||(F.isDefault?0:1)-(B.isDefault?0:1)||Rs(F.ip,B.ip)})[0];return{host:o.ip,localIp:u,interfaceName:w?.name??"",netmask:A,estimated:!w?.netmask,suggested:R?.ip??"",suggestedInterfaceName:R?.name??""}},Xf=(o)=>{let u=ag(o);if(!u)return!1;return Cr(u),G("err",`设备 IP ${u.host} 与本地 IP ${u.localIp}${u.interfaceName?`（${u.interfaceName}）`:""}`+`（掩码 ${u.netmask}，网段 ${Ts(u.localIp,u.netmask)}）`+"不在同一网段，UDP 直连可能不通，已暂停连接等待选择"),!0},lg=async()=>{ni(!0);try{(await ci()).send(JSON.stringify({type:"listLocalIps"})),window.setTimeout(()=>ni(!1),2500)}catch{ni(!1),G("err","刷新本地 IP 失败：连不上本地桥接，请先下载并运行独立桥接 exe"),U("连不上本地桥接，请先运行独立桥接 exe 再刷新")}},ig=()=>{vt.current=[],Br([]),ei(""),en.current="",yt.current=void 0,n(""),Qa(!1),$a(!1),Is(""),Ua("未搜索到设备，请先搜索")},Jf=()=>{let o=$e.current;if(Ze.current){if(Fe.current+=1,it.current=null,Js(),Ze.current=!1,_s(!1),o&&o.readyState===WebSocket.OPEN)o.send(JSON.stringify({type:"searchCancel"}))}if(Ve.current!=="off"){if(Ve.current==="on"&&o&&o.readyState===WebSocket.OPEN){let u=Cs("620",{sIP:Pt.current,iPort:Ut.current||Number(i)||9098});G("tx",u),o.send(JSON.stringify({type:"send",frame:u}))}oi(),Ys(),Wt.current=!1,Ge.current="",Xa.current=null,y("off"),oa("")}nn(),Ka(),ig(),b("本地 IP 已切换，请重新搜索/连接")},Kf=(o)=>{if(!o||o===Ne.current)return;if(Jf(),Mr(o),!Wa({type:"setLocalIp",localIp:o}))ci().then((u)=>u.send(JSON.stringify({type:"setLocalIp",localIp:o}))).catch(()=>{return});G("sys",`本地 IP 已切换到 ${o}，搜索到的设备列表已清空，请重新搜索`),U("本地 IP 已切换，搜索到的设备列表已清空，请重新搜索")},ci=()=>{let o=$e.current;if(o&&o.readyState===WebSocket.OPEN)return Promise.resolve(o);if(o&&o.readyState===WebSocket.CONNECTING&&zr.current)return zr.current;let u=new WebSocket(`ws://127.0.0.1:${s||"8765"}`);$e.current=u;let w=!1,A=new Promise((E,T)=>{let R=window.setTimeout(()=>{if(!w)try{u.close()}catch{}},3500);u.onopen=()=>{w=!0,window.clearTimeout(R),xf(!0),Ms(!1),E(u)},u.onmessage=(F)=>{let B;try{B=JSON.parse(String(F.data))}catch{return}if(B.type==="hello"){Mf.current=typeof B.version==="string"?B.version:"";let D=typeof B.version==="string"?` v${B.version}`:"";G("sys",`本地桥接${D} 已连接（WebSocket 端口 ${Number(B.wsPort)||s||"8765"}，UDP 接收端口 ${Number(B.recvPort)||i||"9098"}）`),si(B)}else if(B.type==="localIps")si(B);else if(B.type==="localIpChanged"){let D=Ne.current;si(B,{fromChange:!0});let M=Ne.current;if(M&&D&&M!==D)Jf(),G("sys",`本地 IP 已切换到 ${M}，搜索到的设备列表已清空，请重新搜索`),U("本地 IP 已切换，搜索到的设备列表已清空，请重新搜索");G("sys",`桥接当前本地 IP：${String(B.localIp??"")}`)}else if(B.type==="mappings"){if(B.mappings&&typeof B.mappings==="object"&&!Array.isArray(B.mappings)){let D={};for(let[M,le]of Object.entries(B.mappings))if(M&&typeof le==="string"&&le)D[M]=le;xt.current=D,li(D)}}else if(B.type==="ready"){Wt.current=!0,Ms(!1),Pt.current=String(B.localIp??"");let D=Xa.current,M=Number(B.recvPort)||Number(D?.recvPort)||9098;if(Ut.current=M,js.current=Date.now(),D&&M!==Number(D.recvPort))r(String(M)),G("err",`接收端口 ${D.recvPort} 被占用，桥接实际绑定 ${M}，619 已按 iPort=${M} 重发；请关闭占用 ${D.recvPort} 的旧桥接/工具，或保持使用 ${M}`),U(`接收端口 ${D.recvPort} 被占用，已改用 ${M} 并重发 619`);if(Array.isArray(B.localIps))si(B);if(nn(),Ge.current=D?.host??"",y("on"),oa(D?.host??""),D?.host){if(ei(D.host),en.current=D.host,yt.current=D.protocolType,Pt.current)Ws(ec(D.host),Pt.current)}if(Qa(!1),$a(!1),oi(),Yl(D?.protocolType))Za.current="",b("B1 协议主动上报 600（Telnet 配置），等待 600 心跳"),G("sys",`已连接 B1 设备 ${D?.host??""}，600 由设备主动上报，不发 619 登录`);else{let le=Cs("619",{sIP:Pt.current,iPort:M});Za.current=le,b(`已发 619 登录（sIP=${Pt.current}，iPort=${M}），等待 600 心跳`),G("tx",le),u.send(JSON.stringify({type:"send",frame:le})),Nr.current=window.setInterval(()=>{if(u.readyState===WebSocket.OPEN&&Za.current)u.send(JSON.stringify({type:"send",frame:Za.current}))},15000)}}else if(B.type==="packet")$h(String(B.frame??""),String(B.from??""));else if(B.type==="searchStarted"){if(Number(B.searchId)===Fe.current&&Ze.current){let D=Array.isArray(B.targets)?B.targets.map(String).join("、"):"255.255.255.255",M=typeof B.localIp==="string"&&B.localIp?B.localIp:Ne.current,le=typeof B.interfaceName==="string"&&B.interfaceName?B.interfaceName:Ja.current.find((_)=>_.ip===M)?.name??"",te=le?`${le}${M?`（本地 IP ${M}）`:""}`:M?`所选网口（本地 IP ${M}）`:"所选网口",ie=it.current,ye=ie?.rounds[ie.index];if(ie?.multi&&ye)Ua(`正在搜索此网卡所有网段：第 ${ie.index+1}/${ie.rounds.length} 个网段 ${ye.label}（本地 IP ${ye.localIp}），已发现 ${vt.current.length} 台…`),G("sys",`广播搜索第 ${ie.index+1}/${ie.rounds.length} 个网段 ${ye.label}：向 ${D}:9999 发 FF0020632{"sNetSet":"NETSET"}，各网段结果合并展示，不按网段过滤`);else Ua(`正在搜索…已在${te}向 UDP 9999 广播 632，搜索此网卡上所有网段的设备，等待 682 反馈（5 秒）`),G("sys",`广播搜索：按网口${te}向 ${D}:9999 发 FF0020632{"sNetSet":"NETSET"}，不按网段过滤`);if(typeof B.warning==="string"&&B.warning)G("err",`桥接：${B.warning}`)}}else if(B.type==="searchDevice"){if(Number(B.searchId)===Fe.current){let D=ff(B.device);if(D)Zs(D)}}else if(B.type==="searchDone"){if(Number(B.searchId)===Fe.current){let D=Array.isArray(B.devices)?B.devices.map(ff).filter((ye)=>ye!==null):[],M=[...vt.current];for(let ye of D){let _=M.findIndex((ke)=>xr(ke)===xr(ye)),J=_>=0?M[_]:void 0;if(J)M[_]={...J,...ye};else M.push(ye)}let le=Es(M);vt.current=le,Br(le);let te=B.cancelled===!0,ie=it.current;if(ie&&ie.seq===Number(B.searchId)&&!te&&ie.index<ie.rounds.length-1){ie.index+=1,$f(ie);return}if(it.current=null,Rn(te?"cancelled":"done",te?"已取消搜索":le.length?`搜索完成，发现 ${le.length} 台设备，点一行填入 IP`:""),G("sys",`广播搜索${te?"已取消":"完成"}，发现 ${le.length} 台设备`),ie)Fr(ie)}}else if(B.type==="searchError"){if(Number(B.searchId)===Fe.current||Ze.current){let D=String(B.message??"广播搜索失败");Fe.current+=1;let M=it.current;if(it.current=null,Rn("error",D),G("err",`广播搜索：${D}`),U(D),M)Fr(M)}}else if(B.type==="error"){let D=String(B.message??"未知错误");if(D.includes("未知消息类型")&&/listLocalIps|setLocalIp|saveMapping|deleteMapping|clearMappings/.test(D)){si({});return}if(Ze.current&&D.includes("未知消息类型")){Fe.current+=1,it.current=null,Rn("error","桥接版本过旧，不支持广播搜索：请点上方按钮重新下载独立桥接 exe 并双击运行新版桥接后重试"),G("err","桥接版本过旧，不支持广播搜索，请点上方按钮重新下载独立桥接 exe"),U("桥接版本过旧，请重新下载独立桥接 exe");return}if(D.includes("尚未 connect")&&Ve.current==="on"&&Ge.current){let M=Date.now();if(M-Hf.current>15000){Hf.current=M;let le=String(Ut.current||Number(ri.current)||9098);if(Xs(le)){G("err",`桥接丢失设备连接（${D}），已自动重新连接设备 ${Ge.current}（接收端口 ${le}），ready 后重发 619`),U("桥接丢失设备连接，正在自动重连并重发 619"),b("桥接丢失设备连接，正在自动重连…");return}}G("err",`桥接：${D}。自动恢复未成功，请点「断开」后重新连接，或改接收端口（如 9097）后重新连接`),U("桥接尚未 connect 设备，请断开后重新连接或改接收端口");return}if(G("err",`桥接：${D}`),U(D),!Wt.current&&Ve.current==="connecting")Ge.current="",nn(),y("off"),oa(""),b("未登录")}},u.onerror=()=>{},u.onclose=()=>{window.clearTimeout(R),oi();let F=Wt.current;if(Wt.current=!1,Ge.current="",xf(!1),$e.current===u)$e.current=null;if(zr.current=null,!w){T(Error("bridge unreachable"));return}if(Ze.current)Fe.current+=1,it.current=null,Rn("error","桥接连接断开，搜索中断：请确认独立桥接 exe 仍在运行后重试"),G("err","桥接断开，广播搜索中断");if(Ve.current==="off"){nn(),Ka();return}if(y("off"),b("未登录"),oa(""),Qa(!1),$a(!1),Ys(),nn(!0),Ka(),!F)Ks(),G("err","连不上本地桥接：请先下载并双击运行独立桥接 exe；若桥接窗口显示已自动换端口，把下方「桥接端口」改成窗口/bridge_ports.txt 里的实际端口（18765/18766）再点「连接本地桥接」"),U("请先运行独立桥接 exe；换端口时改「桥接端口」为实际端口");else Ms(!0),G("err","桥接断开（独立桥接 exe 已退出或连接中断）"),U("桥接断开")}});return zr.current=A,A};Ft(()=>{if(_f.current)return;_f.current=!0,ci().then((o)=>o.send(JSON.stringify({type:"listLocalIps"}))).catch(()=>{return})},[]);let rg=async()=>{if(Ze.current)return;let o=Fe.current+1;Fe.current=o;let u=f==="on"&&Dn?Dn:"",w=u?vt.current.find((A)=>A.ip===u)?.iProtocolType??yt.current:void 0;vt.current=[],Br([]),ei(u),en.current=u,yt.current=w,Qa(!1),$a(!1),Is(""),Ze.current=!0,_s(!0),Ua("正在搜索…正在连接本地桥接");try{let A=await ci();if(Fe.current!==o)return;if(!ii.current){if(A.send(JSON.stringify({type:"listLocalIps"})),await Yf(1000),Fe.current!==o)return}let E=Ja.current.find((te)=>te.ip===Ne.current),T=E?.name?Ja.current.filter((te)=>te.name===E.name):E?[E]:[],R=T.length?T.map((te)=>te.ip):Ne.current?[Ne.current]:[],F=new Map;for(let te of T){let ie=te.netmask||"255.255.255.0",ye=kh(te.ip,ie)||te.ip;if(!F.has(ye))F.set(ye,{localIp:te.ip,netmask:ie,label:Ts(te.ip,ie)})}let B=E?kh(E.ip,E.netmask||"255.255.255.0"):"",D=[...F.entries()].sort(([te,ie],[ye,_])=>te===B?-1:ye===B?1:Rs(ie.localIp,_.localIp)).map(([,te])=>te),M=D.length>1&&!rv(Mf.current),le={seq:o,rounds:M?D:[D[0]??{localIp:Ne.current,netmask:E?.netmask??"",label:Ne.current}],index:0,multi:M,selectedLocalIp:Ne.current,interfaceName:E?.name??"",interfaceLocalIps:R,connected:Ve.current==="on"&&Ge.current?{host:Ge.current,port:a,recvPort:i,protocolType:vt.current.find((te)=>te.ip===Ge.current)?.iProtocolType}:null};if(it.current=le,M)G("sys",`广播搜索：所选网卡${le.interfaceName?`「${le.interfaceName}」`:""}上有 ${D.length} 个网段（${D.map((te)=>te.label).join("、")}），逐网段广播 632 后合并展示，选 ${le.selectedLocalIp} 也能搜到同网卡其它网段的设备`);$f(le)}catch{if(Fe.current!==o)return;Rn("error","连不上本地桥接：请先下载并双击运行独立桥接 exe；若桥接已自动换端口，把「桥接端口」改成桥接窗口/bridge_ports.txt 里的实际端口再点「搜索设备」"),Ks(),G("err","连不上本地桥接，广播搜索未启动：请先下载并双击运行独立桥接 exe，或把「桥接端口」改成实际端口"),U("请先下载并运行独立桥接 exe，再点搜索设备")}},og=()=>{if(!Ze.current)return;Fe.current+=1;let o=it.current;it.current=null;let u=$e.current;if(u&&u.readyState===WebSocket.OPEN)u.send(JSON.stringify({type:"searchCancel"}));if(Rn("cancelled",Vt.length?`已取消搜索，已发现 ${Vt.length} 台设备`:"已取消搜索"),G("sys","已取消广播搜索"),o)Fr(o)},sg=(o)=>{if(n(o.ip),ei(o.ip),en.current=o.ip,yt.current=o.iProtocolType,Ve.current==="off")nn();if(Ve.current==="off"&&Xf(o))return;U(Yl(o.iProtocolType)?`已填入设备 IP ${o.ip}（B1 主动上报 600），点「连接本地桥接」接收心跳`:`已填入设备 IP ${o.ip}，点「连接本地桥接」即可连`),window.setTimeout(()=>{let u=document.getElementById("udp-device-host");if(u)u.focus(),u.select()},0)},Wf=async(o)=>{let u=t.trim();if(!u){U("请先填设备 IP，或先点「搜索设备」广播发现设备"),G("err","未填设备 IP");return}nn(),Ka(),Ge.current="",oa(""),y("connecting"),b("正在连接本地桥接…"),Wt.current=!1;let w=vt.current.find((A)=>A.ip===u)?.iProtocolType??(en.current===u?yt.current:void 0);Xa.current={host:u,port:a,recvPort:i,protocolType:w};try{let A=await ci();if(!ii.current)A.send(JSON.stringify({type:"listLocalIps"})),await Yf(1200);let E=o?.localIpOverride??Ne.current;if(!o?.skipSubnetCheck&&!o?.localIpOverride){let T=vt.current.find((R)=>R.ip===u);if(Xf({ip:u,sDevNum:T?.sDevNum})){y("off"),b("未登录");return}}G("sys",Yl(w)?`已连上本地桥接 ws://127.0.0.1:${s||"8765"}，正在连接 B1 设备 ${u}:${a}${E?`（本地 IP ${E}）`:""}，600 由设备主动上报`:`已连上本地桥接 ws://127.0.0.1:${s||"8765"}，正在登录设备 ${u}:${a}${E?`（本地 IP ${E}）`:""}`),A.send(JSON.stringify({type:"connect",host:u,port:Number(a)||9099,recvPort:Number(i)||9098,localIp:E,...w!==void 0?{iProtocolType:w}:{}}))}catch{Ge.current="",nn(),y("off"),oa(""),b("未登录"),Ks(),G("err","连不上本地桥接：请先下载并双击运行独立桥接 exe；若桥接窗口显示已自动换端口，把「桥接端口」改成窗口/bridge_ports.txt 里的实际端口（18765/18766）再点「连接本地桥接」"),U("请先运行独立桥接 exe；换端口时改「桥接端口」为实际端口")}},cg=()=>{let o=$e.current;if(oi(),Ys(),nn(!0),Ka(),Wt.current=!1,Ge.current="",Ze.current)Fe.current+=1,it.current=null,Rn("cancelled","已取消搜索");if(o&&o.readyState===WebSocket.OPEN){o.send(JSON.stringify({type:"searchCancel"}));let u=Cs("620",{sIP:Pt.current,iPort:Ut.current||Number(i)||9098});G("tx",u),o.send(JSON.stringify({type:"send",frame:u})),o.send(JSON.stringify({type:"disconnect"})),window.setTimeout(()=>o.close(),150)}else if(o)try{o.close()}catch{}$e.current=null,Wt.current=!1,Xa.current=null,y("off"),oa(""),Qa(!1),$a(!1),b("已注销（620）并断开桥接"),G("sys","已断开本地桥接")},dg=()=>{if(f==="on"||f==="connecting")cg();else Wf()},ug=(o)=>{Oh(!0);try{localStorage.setItem("b4-bridge-downloaded","1")}catch{}G("sys",`已打开下载独立桥接 exe ${o.filename}（v${o.version}）`)},fg=async()=>{let o=await $s();if(!o){G("err","读取最新桥接版本失败，请稍后重试"),U("读取最新桥接版本失败，请稍后重试");return}ug(o);let u=document.createElement("a");u.href=o.downloadUrl,u.target="_blank",u.rel="noreferrer",document.body.appendChild(u),u.click(),u.remove()},pg=async()=>{let o=m.map((u)=>`[${u.time}] ${u.dir.toUpperCase()} ${u.text}`).join(`
`);try{await navigator.clipboard.writeText(o),U("日志已复制")}catch{U("复制失败，请用导出 .txt")}},mg=()=>{let o=m.map((u)=>`[${u.time}] ${u.dir.toUpperCase()} ${u.text}`).join(`
`);Eh(`b4-udp-log-${new Date().toISOString().slice(0,19).replace(/[:T]/g,"-")}.txt`,o)},qr=h?Math.max(0,Math.round((Date.now()-h.at)/1000)):null,di=f==="on"&&h!==null&&Date.now()-h.at<4000,ui=Ut.current||Number(i)||9098,tc=f==="on"?h?Math.floor((Date.now()-h.at)/1000):js.current?Math.floor((Date.now()-js.current)/1000):0:0,bg=f==="on"&&tc>=10,an=ui>1025?ui-1:ui+1,ep=Vt.find((o)=>o.ip===ja)??Vt.find((o)=>o.ip===Dn),ua=!!h&&(f==="on"||Yl(ep?.iProtocolType)&&!!ja&&h.sourceIp===ja),nc=ua&&h!==null&&Date.now()-h.at<4000,jt=ua&&h?h.data:{},De=(o)=>Object.prototype.hasOwnProperty.call(jt,o),zt=(o)=>Ds(jt[o]),Pe=(o)=>De(o)?uf(jt[o]):"—",ac=(o)=>{let u=zt(o);return u!==null?yr(u):Pe(o)},_r=zt("iProtocol"),fa=ep?.iProtocolType??(_r!==null&&Ls[_r]!==void 0?_r:void 0),Ir=fa!==void 0?Ls[fa]??"":"",lc=De("iProtocol")?Pe("iProtocol"):fa!==void 0?String(fa):null,ic=lc!==null&&lc.trim()!==""?lc:null,tp=De("iProtocol")?_r:fa??null,rc=tp!==null?Ls[tp]:void 0,ln=zt("iSysSta"),Ye=zt("iOcxoSta"),np=zt("iDevType"),oc=zt("iFreqSwitchSta"),Hr=De("sTsSyncSta")?uf(jt.sTsSyncSta):"",sc=/^[01]{8}$/.test(Hr),cc=sc?Y2.filter((o,u)=>Hr[7-u]==="1"):[],ap=zt("fEnvTemp"),el=zt("iSysRunTime"),zn=zt("iEmitMode"),dc=zn!==null&&Number.isInteger(zn)&&zn>=0,lp=zt("fFreqAccur"),ip=zt("fOcxoVoltage"),rp=typeof jt.sTime==="string"||typeof jt.sTime==="number"?String(jt.sTime).trim():"",uc=rp?J2(rp):null,op=dc?X2.filter(({bit:o})=>zn!==null&&zn>>>o&1).map(({label:o})=>o):[],hg=zn===null||!dc?"unknown":zn&7?"ok":"unknown",tl=new Set,fc=new Set,pc=!1;for(let o of Object.keys(jt)){for(let A of Ch){if(!o.startsWith(A))continue;let E=bf[o.slice(A.length)];if(!E)continue;if(tl.add(E),A==="iSwitch"){pc=!0;let T=jt[o];if(Ds(T)!==null&&Ds(T)!==0)fc.add(E);else if(T===!0||T==="true")fc.add(E)}}let u=/^a(.+)PRN$/.exec(o),w=u?.[1]?bf[u[1]]:void 0;if(w)tl.add(w)}let sp=(o)=>o===null?[]:df.filter((u,w)=>o>>>w&1),cp=df.filter((o)=>sp(np).includes(o)||tl.has(o)),dp=df.filter((o)=>sp(oc).includes(o)||fc.has(o)),mc=[];for(let o of tv)for(let u of o.suffixes){let w=`sWorkSta${u}`;if(De(w))mc.push(`${w} ${uf(jt[w])}`)}let gg=ln===null?"unknown":ln===2||ln===3||ln===5?"ok":ln===0||ln===1?"bad":"unknown",yg=Ye===null?"unknown":Ye===3?"ok":Ye>=0&&Ye<=4?"bad":"unknown",xg=Sh(el),vg=Ye===null?"—":vh[Ye]??`${Ye} 状态待确认`,Sg=Ye!==null&&Ye>=0&&Ye<=4?`ocxo-${Ye}`:"ocxo-unknown",wg=f==="on"?"已连接桥接":Fh?"桥接已运行（未连设备）":Gh?"桥接断开":zh?"已下载未运行":"未下载",up=f==="on"&&Dn?Vt.find((o)=>o.ip===Dn):void 0,nl=f==="on"&&Dn?Vt.filter((o)=>o.ip!==Dn):[],kg=nl.length>0,Ag=(()=>{let o=new Map;for(let u of ti){let w=u.name||"未命名网口",A=o.get(w);if(A)A.push(u);else o.set(w,[u])}return[...o.entries()].map(([u,w])=>({name:u,ips:[...w].sort((A,E)=>Rs(A.ip,E.ip))}))})(),fp=ti.find((o)=>o.ip===sa)?.netmask||"255.255.255.0",bc=(o)=>!!sa&&ht(o.ip)!==null&&!pf(sa,o.ip,fp),hc=(o)=>{let u=f==="on"&&Dn===o.ip,w=bc(o),A=[o.sDevNum?`sDevNum ${o.sDevNum}`:"",o.iDevType!==void 0?`设备类型 ${o.iDevType} · ${W2[o.iDevType]??"未知"}`:"",o.iProtocolType!==void 0?`协议 ${Ls[o.iProtocolType]??o.iProtocolType}`:"",o.sMAC?`MAC ${o.sMAC}`:"",o.sMASK?`掩码 ${o.sMASK}`:"",o.sGATEWAY?`网关 ${o.sGATEWAY}`:"",o.iNetConnectSta!==void 0?`网络连接${o.iNetConnectSta===1?"已建立":"未建立"}`:"",o.sARMVer?`ARM ${o.sARMVer}`:"",o.sFPGAVer?`FPGA ${o.sFPGAVer}`:""].filter(Boolean).join(" · ");return v("button",{type:"button",className:`udp-device${ja===o.ip?" selected":""}`,"aria-label":`选择设备 ${o.ip}${w?"，与本地 IP 不同网段":""}`,"aria-pressed":ja===o.ip,onClick:()=>sg(o),children:[d("span",{className:"udp-device-ip",children:o.ip}),u&&d("span",{className:"udp-pill ok",children:"已连接"}),ja===o.ip&&d("span",{className:"udp-pill",children:"已选中"}),A&&d("span",{className:"udp-device-meta",children:A}),w&&d("span",{className:"udp-pill warn udp-device-subnet-warn",children:"与本地 IP 不同网段"})]},xr(o))},pp=(o)=>{let u=o.filter((T)=>!bc(T)),w=o.filter(bc),A=new Map;for(let T of w){let R=iv(T.ip,fp);A.set(R,(A.get(R)??0)+1)}let E=[...A.entries()].map(([T,R])=>`${T} ${R} 台`).join("、");return v(ge,{children:[u.map(hc),u.length===0&&w.length>0&&d("p",{className:"udp-device-same-empty",children:"同网段暂无设备"}),w.length>0&&v(ge,{children:[v("button",{type:"button",className:"udp-device udp-device-fold","aria-expanded":Er,"aria-label":`不同网段设备共 ${w.length} 台，${E}，${Er?"点击收起":"点击展开"}`,onClick:()=>$a((T)=>!T),children:[v("span",{className:"udp-device-ip",children:["不同网段设备（共 ",w.length," 台）"]}),d("span",{className:"udp-device-meta",children:E}),d("span",{className:"udp-pill warn",children:Er?"点击收起":"点击展开"})]}),Er&&w.map(hc)]})]})},Ot=P.trim()?Bh(P):null,mp=(o)=>{let u=Bh(o);if(!u.ok){G("err",`自定义发送未发送：${u.message}${u.correctedFrame??""}`),U("帧校验未通过，未发送");return}Pf(u.frame,null,"custom")},Bg=(()=>{if(!ee)return"";if(ee.kind==="waiting")return`等待反馈…已发送 ${ee.code}，期望反馈 ${ee.expected}（${ee.waitSec} 秒超时）`;if(ee.kind==="timeout")return ee.note??`超时未收到反馈（已等 ${ee.waitSec} 秒）：发送 ${ee.code}，期望反馈 ${ee.expected}`;if(ee.kind==="error")return ee.note??"帧未发出";let o=ee.recvAt??ee.sentAt,u=Math.max(0,o-ee.sentAt),w=ee.iState!==void 0?` · iState=${ee.iState} ${ee.iState===1?"成功":ee.iState===0?"失败":"不支持"}`:"";return`已收到反馈 ${ee.expected} · 反馈时间 ${mf(o)} 北京时间 · `+`耗时 ${u} ms · ${ee.code} → ${ee.expected}${w}${ee.late?" · 超时后收到":""}`})(),Vr=cf(lt),bp=lt.filter((o)=>o.status==="supported"),hp=lt.filter((o)=>o.status!=="supported"),gc=(o)=>v("div",{className:`selfcheck-row is-${o.status}`,children:[v("a",{className:"selfcheck-row-main",href:`#cmd-${o.code}-${o.builderIdx}`,"aria-label":`跳到 ${o.code} ${o.title} 命令卡片`,onClick:(u)=>Kh(o,u),children:[d("span",{className:"selfcheck-code",children:o.code}),d("span",{className:"selfcheck-title",children:o.title}),d("span",{className:`selfcheck-status is-${o.status}`,children:o.label}),v("span",{className:"selfcheck-meta",children:["反馈 ",o.feedback," · iState ",o.iState??"—"," · 耗时 ",o.elapsedMs," ms",o.note?` · ${o.note}`:""]})]}),v("details",{className:"selfcheck-raw",children:[d("summary",{"aria-label":`查看 ${o.code} 原始帧`,children:"原始帧"}),o.rawFrame?d("code",{children:o.rawFrame}):d("p",{className:"selfcheck-raw-empty",children:"无反馈帧"}),d("span",{className:"selfcheck-raw-label",children:"发送帧"}),d("code",{children:o.sentFrame})]})]},o.code),Lg=v("section",{className:"udp-panel","aria-label":"UDP 客户端",children:[v("div",{className:"udp-head",children:[d("h2",{children:"UDP 客户端（2.0）"}),v("span",{className:`udp-pill ${di?"ok":f==="on"?"warn":f==="connecting"?"off":Gh?"bad":"off"}`,children:[d("span",{className:"udp-dot"}),f==="off"?"未连接":f==="connecting"?"连接中…":di?"已连接 · 在线":"已连接 · 等待心跳"]})]}),v("p",{className:"udp-note",children:["浏览器发不了原生 UDP，局域网设备走",d("strong",{children:"本地桥接"}),"。"]}),v("div",{id:"udp-download",className:`udp-download${Ih?" flash":""}`,children:[v("div",{className:"udp-download-head",children:[d("strong",{children:"下载独立桥接 exe"}),d("span",{children:Nn.info?`v${Nn.info.version} · Windows`:"Windows"}),v("span",{className:`udp-pill ${di?"ok":f==="connecting"?"off":f==="on"?"warn":Fh?"warn":Gh?"bad":"off"}`,children:[d("span",{className:"udp-dot"}),"桥接状态：",wg]})]}),d("div",{className:"udp-download-btns",children:d("button",{type:"button",className:"udp-btn primary","aria-busy":Nn.status==="loading",onClick:()=>void fg(),children:Nn.status==="loading"?"下载独立桥接 exe · 读取中…":Nn.info?`下载独立桥接 exe · v${Nn.info.version}`:"下载独立桥接 exe"})}),d("p",{className:"udp-note",children:"作用：让浏览器页面能连局域网里的设备，代发 UDP、代收 600 心跳和反馈。不用安装 Python/Node 或任何环境；点上方按钮下载，需联网。"}),v("ol",{className:"udp-steps",children:[v("li",{children:["下载",Nn.info?` ${Nn.info.filename} `:"独立桥接 exe ","后双击即运行，窗口打印实际端口并写 bridge_ports.txt。"]}),d("li",{children:"回页面把「桥接端口」改成窗口里的实际端口（自动试 18765/18766，UDP 19098/19099），点「搜索设备」选设备或手动填 IP，再点「连接本地桥接」；619 登录后收到 600 心跳即在线。"})]}),d("p",{className:"udp-note",children:"排错：与设备同局域网、防火墙放行，端口占用先关已有桥接/exe，排查 netstat -ano | findstr :8765；未签名首次运行 SmartScreen 点「更多信息→仍要运行」。"})]}),v("div",{className:"udp-search","aria-label":"广播搜索设备",children:[v("div",{className:"udp-search-head",children:[d("strong",{children:"广播搜索设备"}),qs?v(ge,{children:[d("span",{className:"udp-pill warn",children:"正在搜索…"}),d("button",{type:"button",className:"udp-btn small",onClick:og,children:"取消搜索"})]}):d("button",{type:"button",className:"udp-btn small primary",disabled:be,title:be?"协议自检中，请先停止自检":void 0,onClick:()=>void rg(),children:"搜索设备"})]}),d("p",{className:"udp-note",children:"搜索此网卡上所有网段的设备：向 UDP 9999 广播 632 等 682 反馈，本地 IP 只用来定网口、不定网段；网卡上有多个网段时逐网段广播后合并展示。"}),vf&&d("p",{className:"udp-search-status",role:"status",children:vf}),Vt.length>0&&d("div",{className:"udp-device-list",children:kg?v(ge,{children:[up&&hc(up),v("button",{type:"button",className:"udp-device udp-device-fold","aria-expanded":Lr,"aria-label":`其他设备共 ${nl.length} 台，${Lr?"点击收起":"点击展开"}`,onClick:()=>Qa((o)=>!o),children:[v("span",{className:"udp-device-ip",children:["其他设备（共 ",nl.length," 台）"]}),v("span",{className:"udp-device-meta",children:[nl.slice(0,3).map((o)=>o.ip).join("、"),nl.length>3?"…":""]}),d("span",{className:"udp-pill",children:Lr?"点击收起":"点击展开"})]}),Lr&&pp(nl)]}):pp(Vt)}),Mh==="done"&&!qs&&Vt.length===0&&v("div",{className:"udp-search-empty",children:[d("strong",{children:"未发现设备"}),d("p",{children:"排错：确认设备接在所选本地 IP 的同一网口、设备已上电、独立桥接 exe 正在运行； Windows 防火墙请放行独立桥接 exe 的 UDP（广播 9999、接收 9098）。"})]})]}),d("div",{className:"udp-form",children:v("div",{className:"udp-form-row",children:[v("label",{className:"udp-field-host",children:["设备 IP",d("input",{id:"udp-device-host","aria-label":"设备 IP",value:t,onChange:(o)=>{let u=o.target.value;if(n(u),u.trim()!==en.current)ei(""),en.current="",yt.current=void 0},placeholder:"如 192.168.10.100",inputMode:"text",autoComplete:"off"})]}),v("div",{className:"udp-localip",children:[v("label",{children:["本地 IP",d("select",{"aria-label":"本地 IP",value:sa,disabled:ti.length===0,onChange:(o)=>Kf(o.target.value),children:ti.length===0?d("option",{value:"",children:kf?"桥接版本旧，请重新下载":Sf?"未检测到本地 IP":"先运行桥接后点刷新"}):Ag.map((o)=>d("optgroup",{label:o.name,children:o.ips.map((u)=>v("option",{value:u.ip,children:[u.ip,u.netmask?` · ${u.netmask}`:"",u.isDefault?" · 默认":""]},u.ip))},o.name))})]}),d("button",{type:"button",className:"udp-btn small","aria-label":"刷新本地 IP",disabled:Bf,onClick:()=>void lg(),children:Bf?"刷新中…":"刷新"})]}),v("label",{className:"udp-field-port",children:["设备端口",d("input",{type:"text","aria-label":"设备端口",value:a,onChange:(o)=>l(o.target.value.replace(/[^\d]/g,"")),inputMode:"numeric"})]}),v("label",{className:"udp-field-port",children:["接收端口",d("input",{type:"text","aria-label":"接收端口",value:i,onChange:(o)=>r(o.target.value.replace(/[^\d]/g,"")),onBlur:Uf,onKeyDown:(o)=>{if(o.key==="Enter")o.preventDefault(),Uf(),o.currentTarget.blur()},title:"默认 9098，就是 619 登录发给设备的 iPort；已连接时改完失焦/回车即重绑并重发 619。收不到心跳多半是此端口被旧桥接/其它工具占用，改一个（如 9097）即可",inputMode:"numeric"})]}),v("label",{className:"udp-field-port",children:["桥接端口",d("input",{"aria-label":"桥接端口",value:s,onChange:(o)=>c(o.target.value.replace(/[^\d]/g,"")),inputMode:"numeric"})]}),d("button",{type:"button",className:`udp-btn udp-connect-btn ${f==="off"?"primary":"danger"}`,onClick:dg,children:f==="off"?"连接本地桥接":"断开"}),d("button",{type:"button",className:"udp-btn udp-selfcheck-btn",disabled:f!=="on"||be,"aria-label":be?"自检中…":"协议自检","aria-busy":be,title:be?"协议自检中":f==="on"?"只发查询类命令逐条自检，不发设置/发射/升级命令":"未连接设备，请先连接后再协议自检",onClick:()=>void Yh(),children:be?"自检中…":"协议自检"})]})}),d("p",{className:"udp-note udp-localip-note",children:kf?"当前桥接版本旧，不支持选择本地 IP，请点上方按钮重新下载独立桥接 exe 覆盖旧版。":Sf&&ti.length===0?"未检测到本地 IP，请检查网卡连接后点「刷新」重新枚举。":sa?"广播搜索按所选本地 IP 所在网卡搜索此网卡上所有网段的设备，不按网段过滤；连接时若设备与本地 IP 不同网段，会先提示再决定是否切换。":"本地 IP 按网口分组显示；广播搜索此网卡上所有网段的设备，连接时不同网段会先提示。"}),Object.keys(ai).length>0&&v("div",{className:"udp-mappings","aria-label":"已保存的设备本地 IP 对应关系",children:[v("div",{className:"udp-mappings-head",children:[d("strong",{children:"已保存对应关系"}),d("span",{children:"仅作不同网段提示时的同网段建议，不会自动切换"}),d("button",{type:"button",className:"udp-btn small",onClick:tg,children:"清空全部"})]}),Object.entries(ai).map(([o,u])=>v("div",{className:"udp-mapping",children:[v("span",{children:[o," → ",u]}),d("button",{type:"button",className:"udp-btn small","aria-label":`删除对应关系 ${o}`,onClick:()=>eg(o),children:"删除"})]},o))]}),v("p",{className:"udp-login",children:["登录状态：",x]}),bg&&v("div",{className:"udp-recv-hint",role:"alert",children:[v("span",{children:["已连接但 ",tc," 秒没收到 600 心跳：接收端口 ",ui," ","可能被旧桥接/其它工具占用，设备心跳发到了别的程序。改一个接收端口即可恢复 （桥接会重绑新端口并自动重发 619，iPort 跟着改）。"]}),v("button",{type:"button",className:"udp-btn small primary","aria-label":`改用接收端口 ${an} 并重连`,onClick:()=>{if(r(String(an)),ri.current=String(an),Or.current={port:an,at:Date.now()},Xs(String(an)))b(`接收端口已改为 ${an}，正在重新绑定并重发 619 登录…`),G("sys",`心跳超时 ${tc} 秒，接收端口 ${ui} 疑似被占用，已改用 ${an} 重连，ready 后自动重发 619（iPort=${an}）`);else U("桥接已断开，请先重新连接")},children:["改用 ",an," 并重连"]})]}),v("div",{className:"udp-fb-timeout",children:[v("label",{children:["反馈超时（秒）",d("input",{"aria-label":"反馈超时秒数",value:z,onChange:(o)=>W(o.target.value.replace(/[^\d]/g,"")),inputMode:"numeric"})]}),d("span",{children:"默认 3 秒，范围 1–30 秒"})]}),v("div",{className:"udp-selfcheck","aria-label":"协议自检结果",children:[v("div",{className:"selfcheck-head",children:[d("strong",{children:"协议自检"}),d("span",{className:`udp-pill ${be?"warn":lt.length?"ok":"off"}`,children:be?"自检中":lt.length?Wl?.stateText==="已停止"?"已停止":"已完成":"未自检"}),v("span",{className:"selfcheck-head-btns",children:[be&&d("button",{type:"button",className:"udp-btn small danger",onClick:Zh,children:"停止自检"}),d("button",{type:"button",className:"udp-btn small",disabled:lt.length===0,onClick:()=>void Xh(),children:"复制结果"}),d("button",{type:"button",className:"udp-btn small",disabled:lt.length===0,onClick:Jh,children:"导出 .txt"}),d("button",{type:"button",className:"udp-btn small",disabled:lt.length===0||be,"aria-label":"清空自检结果",title:be?"自检中，请先停止自检":"只清自检结果，不影响收发日志",onClick:()=>{Ka(),U("自检结果已清空")},children:"清空"})]})]}),d("p",{className:"udp-note selfcheck-note",children:"只发查询类命令（631、632、731–744），不发设置/发射/升级命令；默认只显示支持的协议，不支持和失败折叠起来。"}),(be||lt.length>0)&&v(ge,{children:[v("p",{className:"selfcheck-summary",role:"status",children:[Zl(lt),be&&Va?` · 自检中，已完成 ${Va.done}/${Va.total}${Va.code?`，正在查 ${Va.code} ${Va.title}`:""}`:""]}),hf&&d("p",{className:"selfcheck-note-line",children:hf}),v("div",{className:"selfcheck-filters",role:"group","aria-label":"自检结果过滤",children:[d("button",{type:"button",className:`udp-btn small${Kl==="supported"?" primary":""}`,"aria-pressed":Kl==="supported",onClick:()=>wr("supported"),children:"只看支持"}),d("button",{type:"button",className:`udp-btn small${Kl==="all"?" primary":""}`,"aria-pressed":Kl==="all",onClick:()=>wr("all"),children:"全部"})]}),Kl==="all"?d("div",{className:"selfcheck-list",children:lt.map(gc)}):v(ge,{children:[d("div",{className:"selfcheck-list",children:bp.length>0?bp.map(gc):d("p",{className:"selfcheck-empty",children:be?"暂无支持的协议，正在自检…":"暂无支持的协议"})}),hp.length>0&&v(ge,{children:[v("button",{type:"button",className:"selfcheck-fold","aria-expanded":kr,"aria-label":`不支持 ${Vr.unsupported} 条、失败 ${Vr.failed} 条，${kr?"点击收起":"点开查看"}`,onClick:()=>Os((o)=>!o),children:["不支持 ",Vr.unsupported," 条、失败"," ",Vr.failed," 条（",kr?"点击收起":"点开查看","）"]}),kr&&d("div",{className:"selfcheck-list",children:hp.map(gc)})]})]})]}),!be&&lt.length===0&&d("p",{className:"selfcheck-empty",children:f==="on"?"点连接按钮旁的「协议自检」开始，结果只列支持的协议。":"连接设备后点「协议自检」开始，结果只列支持的协议。"})]}),v("div",{className:"udp-status","aria-label":"600 心跳状态",children:[v("button",{type:"button",className:"hb-head","aria-expanded":L,"aria-controls":"hb-body","aria-label":`${L?"收起":"展开"}最近 600 心跳`,onClick:()=>N((o)=>!o),children:[d("span",{className:"hb-head-title",children:"最近 600 心跳"}),v("span",{className:`udp-pill ${di?"ok":f==="off"?Gh?"bad":"off":f==="connecting"?"off":"warn"}`,children:[d("span",{className:"udp-dot"}),f==="on"?"已连接":f==="connecting"?"正在连接":ua?"未连接 · 主动上报":"未连接"]}),d("span",{className:"hb-head-time",children:ua&&h?`最新心跳 ${new Date(h.at).toLocaleTimeString("zh-CN",{hour12:!1})}${qr!==null?`（${qr} 秒前）`:""}${nc?"":" · 心跳超时"}`:"未收到 600 心跳"}),d("span",{className:`hb-head-arrow${L?" open":""}`,"aria-hidden":"true",children:"▾"})]}),L&&v("div",{id:"hb-body",children:[v("div",{className:"hb-grid",children:[d(at,{title:"最近 600 心跳",value:ua&&h?`${new Date(h.at).toLocaleTimeString("zh-CN",{hour12:!1})}${qr!==null?`（${qr} 秒前）`:""}${nc?"":" · 心跳超时"}`:f==="on"?"已连接，等待 600 心跳":f==="connecting"?"正在连接，未收到 600 心跳":"未连接，未收到 600 心跳",meta:Ir?`600 · 本机接收时间 · ${Ir}`:"600 · 本机接收时间",tone:ua?nc?"ok":"bad":"unknown"}),d(at,{title:"系统状态",value:ln!==null?`${ln} · ${Z2[ln]??"未知"}`:Pe("iSysSta"),meta:"iSysSta",tone:gg}),d(at,{title:"时间",value:uc?v(ge,{children:[v("span",{children:["北京时间 ",uc.beijing]}),v("span",{children:["UTC ",uc.utc]})]}):Pe("sTime"),meta:"sTime · UTC"}),d(at,{title:"温度",value:ap!==null?yr(ap):Pe("fEnvTemp"),meta:"fEnvTemp · ℃"}),d(at,{title:"运行时间",value:el!==null&&el>=0?Sh(el):Pe("iSysRunTime"),meta:el!==null?`iSysRunTime · ${yr(el)} s`:"iSysRunTime · s"}),d(at,{title:"发射模式",value:!De("iEmitMode")?"—":!dc?Pe("iEmitMode"):zn===0?"未发射":op.length?op.join("、"):"未知（保留位）",meta:De("iEmitMode")?`iEmitMode · 值 ${Pe("iEmitMode")}`:"iEmitMode",tone:hg}),d(at,{title:"频率精度",value:lp!==null?yr(lp):Pe("fFreqAccur"),meta:"fFreqAccur · ns"}),d(at,{title:"OCXO",value:De("iOcxoSta")||De("fOcxoVoltage")?v(ge,{children:[De("iOcxoSta")&&d("span",{children:Ye!==null?`${Ye} · ${vh[Ye]??"未知"}`:Pe("iOcxoSta")}),De("fOcxoVoltage")&&d("span",{children:`压控电压 ${ip!==null?yr(ip):Pe("fOcxoVoltage")} V`})]}):"—",meta:"iOcxoSta / fOcxoVoltage · V",tone:yg}),d(at,{title:"定点经纬高",span2:!0,value:`${ac("dbFixLon")} / ${ac("dbFixLat")} / ${ac("dbFixAlt")}`,meta:"dbFixLon / dbFixLat / dbFixAlt · 度 / 度 / m"}),d(at,{title:"设备编号 / 协议版本",value:v("span",{className:"hb-dev-proto",children:[d("span",{children:Pe("sDevNum")}),d("span",{"aria-hidden":"true",children:"/"}),ic===null?d("span",{children:"—"}):d("span",{className:`hb-proto-badge${rc?"":" unknown"}`,children:rc?`${ic} · ${rc}`:`${ic} · 未知协议`})]}),meta:"sDevNum / iProtocol"}),d(at,{title:"授时同步",value:!De("sTsSyncSta")?"—":sc?cc.length?`异常：${cc.join("、")}`:"正常":Hr,meta:De("sTsSyncSta")?`sTsSyncSta · ${Hr}`:"sTsSyncSta",tone:!sc?"unknown":cc.length?"bad":"ok"}),d(at,{title:"可用频点",wide:!0,value:cp.length?d("span",{className:"udp-chips",children:cp.map((o)=>d("i",{className:"on",children:o},o))}):De("iDevType")&&np===null?Pe("iDevType"):De("iDevType")||tl.size?"无":"—",meta:[De("iDevType")?`iDevType · ${Pe("iDevType")}`:"",tl.size?`600 实际频点字段 ${tl.size} 个频点`:""].filter(Boolean).join(" · ")||"iDevType"}),d(at,{title:"当前开频点",wide:!0,value:dp.length?d("span",{className:"udp-chips",children:dp.map((o)=>d("i",{className:"on",children:o},o))}):De("iFreqSwitchSta")&&oc===null?Pe("iFreqSwitchSta"):oc===0||pc?"全关":"—",meta:[De("iFreqSwitchSta")?`iFreqSwitchSta · ${Pe("iFreqSwitchSta")}`:"",pc?"iSwitch 频点字段":""].filter(Boolean).join(" · ")||"iFreqSwitchSta"}),d(at,{title:"1 频点工作状态",wide:!0,value:mc.length?d(ge,{children:mc.map((o)=>d("span",{children:o},o))}):"—",meta:fa!==void 0?`sWorkSta + ${ev(fa)?"GPS/BDS/GLO/GAL":"L1/B1I/G1/E1"}${Ir?` · ${Ir}`:""}`:"sWorkSta · 按 600 实际字段名"})]}),ua&&h&&v("details",{className:"udp-raw",children:[d("summary",{children:"最近心跳原始帧"}),d("code",{children:h.raw})]})]})]}),v("div",{className:"udp-custom","aria-label":"自定义发送完整指令",children:[v("div",{className:"udp-custom-head",children:[d("strong",{children:"自定义发送完整指令"}),d("button",{type:"button",className:"udp-btn small",onClick:()=>Q('FF0037619{"sIP":"192.168.10.230","iPort":9098}'),children:"填入示例"})]}),v("p",{className:"udp-note",children:["贴入或手写一整条完整帧：FF + 4 位十进制体长 + 3 位命令号 + JSON 体。 粘贴时自动去掉空格/换行；发送前校验体长，错了不发送并给出正确长度。",f!=="on"?"未连接设备，请先连接后再发送。":""]}),d("label",{className:"udp-custom-label",htmlFor:"udp-custom-frame",children:"完整指令帧"}),d("textarea",{id:"udp-custom-frame",className:"udp-custom-input","aria-label":"自定义完整指令帧",rows:3,spellCheck:!1,placeholder:'例如 FF0037619{"sIP":"192.168.10.230","iPort":9098}',value:P,onChange:(o)=>Q(o.target.value),onPaste:(o)=>{let u=Dh(o.clipboardData.getData("text"));if(!u)return;o.preventDefault();let w=o.currentTarget,A=w.selectionStart??P.length,E=w.selectionEnd??P.length;Q(P.slice(0,A)+u+P.slice(E))}}),v("div",{className:"udp-custom-btns",children:[d("button",{type:"button",className:"udp-btn primary",disabled:f!=="on"||be,title:be?"协议自检中，请先停止自检":f==="on"?"校验通过后发送这条完整帧":"未连接设备，请先连接",onClick:()=>mp(P),children:"发送"}),d("button",{type:"button",className:"udp-btn",onClick:()=>Q(""),children:"清空"})]}),Ot&&(Ot.ok?v("p",{className:"udp-custom-ok",role:"status",children:["格式正确：命令 ",Ot.code,"，JSON 体 ",Ot.bodyBytes," ","字节，体长 ",String(Ot.declared).padStart(4,"0")," 一致，期望反馈"," ",Ns(Ot.code),"。",f!=="on"?"未连接设备，请先连接后再发送。":""]}):v("div",{className:"udp-custom-error",role:"alert",children:[d("p",{children:Ot.message}),Ot.correctedFrame&&v(ge,{children:[d("code",{children:Ot.correctedFrame}),d("button",{type:"button",className:"udp-btn primary small",disabled:f!=="on"||be,title:be?"协议自检中，请先停止自检":f==="on"?"直接发送修正体长后的完整帧":"未连接设备，请先连接",onClick:()=>{if(Ot.correctedFrame)mp(Ot.correctedFrame)},children:"用修正帧发送"}),f!=="on"&&d("span",{children:"未连接设备，请先连接后再发送。"})]})]})),ee&&d("p",{className:`udp-custom-fb is-${ee.kind}`,role:"status","aria-label":"自定义发送反馈",children:Bg})]}),v("div",{className:"udp-log-head",children:[d("strong",{children:"收发日志"}),v("label",{className:"udp-check",children:[d("input",{type:"checkbox",checked:g,onChange:(o)=>S(o.target.checked),"aria-label":"显示 600 心跳帧"}),"显示 600 心跳帧"]}),v("span",{className:"udp-log-btns",children:[d("button",{type:"button",className:"udp-btn small",onClick:()=>void pg(),children:"复制日志"}),d("button",{type:"button",className:"udp-btn small",onClick:mg,children:"导出 .txt"}),d("button",{type:"button",className:"udp-btn small",onClick:()=>p([]),children:"清空"})]})]}),d("div",{className:"udp-log",ref:Rf,"aria-label":"收发日志","aria-live":"polite",children:m.length===0?d("p",{className:"udp-log-empty",children:"暂无收发记录。连接设备后，发送帧与设备反馈帧显示在这里。"}):m.map((o)=>v("div",{className:`udp-log-line ${o.dir}`,children:[d("span",{className:"t",children:o.time}),d("span",{className:"d",children:o.dir==="tx"?"发":o.dir==="rx"?"收":o.dir==="err"?"错":"·"}),d("code",{children:o.text})]},o.id))}),d("p",{className:"udp-note warn",children:"安全：客户端只发你在组包区/自定义发送区确认过的帧，不会自动发 602 / 625 开发射类指令； 发射类命令发送前会二次确认。结束测试先关发射，再断开（断开时自动发 620 注销）。"})]});return v(ge,{children:[d("div",{ref:Df}),Hs?il(Lg,Hs):null,Cf?il(d(ph,{}),Cf):null,Nf?il(d(of,{compact:!0}),Nf):null,Ef?il(d(ch,{}),Ef):null,f!=="off"&&v("button",{type:"button",className:`udp-float ${di?"ok":"warn"}`,onClick:()=>{_a(),document.getElementById("udp-client")?.scrollIntoView({behavior:"smooth"})},"aria-label":"回到 UDP 客户端面板",children:[di?"● 设备在线":"● 等待心跳",` · ${xg} · 晶振状态 `,d("span",{className:`udp-float-ocxo ${Sg}`,children:vg})]}),gf&&d("div",{className:"udp-toast",role:"status",children:gf}),Oe&&d("div",{className:"udp-modal-backdrop",role:"presentation",children:v("div",{className:"udp-modal",role:"alertdialog","aria-label":"本地 IP 与设备 IP 不在同一网段",children:[d("h3",{children:"不在同一网段"}),v("p",{children:["设备 IP ",d("b",{children:Oe.host})," 与本地 IP"," ",d("b",{children:Oe.localIp}),Oe.interfaceName?`（${Oe.interfaceName}）`:"","（掩码 ",Oe.netmask,Oe.estimated?"，按 /24 估算":"","，网段"," ",Ts(Oe.localIp,Oe.netmask),"）不在同一网段，UDP 直连可能不通。"]}),Oe.suggested?v("p",{children:["本机有同网段本地 IP ",d("b",{children:Oe.suggested}),Oe.suggestedInterfaceName?`（${Oe.suggestedInterfaceName}）`:"","，可切换到该本地 IP 后再连接。"]}):d("p",{children:"本机没有与设备同网段的本地 IP，请检查网线/网卡，或仍要连接试试。"}),v("div",{className:"udp-modal-btns",children:[d("button",{type:"button",className:"udp-btn primary",disabled:!Oe.suggested,"aria-label":Oe.suggested?"切换到同网段本地 IP":"切换到同网段本地 IP（本机没有同网段本地 IP）",onClick:()=>{let o=Oe;Cr(null),Ws(ec(o.host),o.suggested),Kf(o.suggested)},children:"切换到同网段本地 IP"}),d("button",{type:"button",className:"udp-btn",onClick:()=>{let o=Oe;Cr(null),Ws(ec(o.host),o.localIp),G("err",`仍用本地 IP ${o.localIp} 连接跨网段设备 ${o.host}，若收不到心跳请换同网段本地 IP`),Wf({skipSubnetCheck:!0,localIpOverride:o.localIp})},children:"仍要连接"}),d("button",{type:"button",className:"udp-btn",onClick:()=>Cr(null),children:"取消"})]})]})}),O&&d("div",{className:"udp-modal-backdrop",role:"presentation",children:v("div",{className:"udp-modal",role:"alertdialog","aria-label":"发射类命令确认",children:[d("h3",{children:"发射类命令确认"}),v("p",{children:["这条是 ",Jl(O.frame)?.code," 发射控制指令，发送后设备可能开始发射。 请确认帧内容无误、测试环境允许发射。"]}),d("code",{children:O.frame}),v("div",{className:"udp-modal-btns",children:[d("button",{type:"button",className:"udp-btn",onClick:()=>V(null),children:"取消"}),d("button",{type:"button",className:"udp-btn danger",onClick:()=>{let o=O;V(null),Gr(o.frame,o.builderIdx,o.source)},children:"确认发送"})]})]})})]})}var Rh=document.querySelector("[data-generated-space-root]");if(!Rh)throw Error("missing root element");tf(Rh).render(d(xc,{children:d("div",{className:"hatch-space-root","data-hatch-space-root":!0,children:d(Th,{})})}));
