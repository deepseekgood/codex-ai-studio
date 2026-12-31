const studioThemes = [
  {id:'neon', name:'霓虹夜城', scene:studioCity, emblem: '<path fill="currentColor" d="M12 3h8l-7 7h7L5 23l5-10H4z"/><path fill="currentColor" opacity=".55" d="M6 3h3l-7 9H0z"/>'},
  {id:'candy', name:'奶糖云朵', scene:studioClouds, emblem: '<path fill="currentColor" d="M12 21C5 16 1 12 1 8a6 6 0 0 1 11-3A6 6 0 0 1 23 8c0 4-4 8-11 13Z"/><path d="M4.6 8q.5-2.4 3-2.5" stroke="white" fill="none" stroke-width="2" stroke-linecap="round"/>'},
  {id:'pixel', name:'像素营地', scene:studioCamp, emblem: '<path fill="currentColor" d="M4 5h5v2h6V5h5v2h2v4h2v8h-2v2h-4v-2h-2v-2H8v2H6v2H2v-2H0v-8h2V7h2zm1 4v2H3v2h2v2h2v-2h2v-2H7V9zm13 0v2h2V9zm-3 3v2h2v-2z" fill-rule="evenodd"/>'}
];

function studioEmblem(theme) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24">${theme.emblem}</svg>`;
}

function studioCity() {
  const towers = [
    [326,43,55],[392,28,72],[426,38,39],[475,53,66],[538,30,29],[573,27,55],[610,41,41],
    [660,31,71],[695,23,46],[724,27,78],[754,15,86],[888,17,80],[912,24,61],[941,33,42],
    [981,18,72],[1007,39,21],[1052,32,54],[1090,36,33]
  ];
  const city = towers.map(([left,width,top],index) => {
    const light = ['#60eeff','#fb58da','#a08aff'][index % 3];
    const side = Math.round(width * .35);
    const height = 111 - top;
    return `<g transform="translate(${left} ${top})">
      <path d="M4 0v-5h${side}v5m-3-5v-12" fill="#180f43" stroke="#241958"/>
      <circle cx="${side + 1}" cy="-17" r="1" fill="#ffa4ef"/>
      <path d="M0 0h${width}v${height}H0Z" fill="#0e0a30"/>
      <rect width="${side}" height="${height}" fill="#282063"/>
      <rect x="2" y="4" width="${width-4}" height="${height-5}" fill="url(#windows)"/>
      <path d="M0 1h${width}m-3 5v${height*.56}" fill="none" stroke="${light}" stroke-width="1.6" class="city-light"/>
      <path d="M1 10h${side}m0 5H1m0 5h${side}" stroke="${light}" opacity=".7"/>
    </g>`;
  }).join('');
  return `<svg viewBox="0 0 1120 144">
    <defs>
      <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#130e38"/><stop offset=".51" stop-color="#6130bd"/><stop offset=".78" stop-color="#fe59cb"/><stop offset="1" stop-color="#0c1042"/></linearGradient>
      <radialGradient id="haze"><stop stop-color="#ffc9ab"/><stop offset=".32" stop-color="#ff5599"/><stop offset="1" stop-color="#9d30fc" stop-opacity="0"/></radialGradient>
      <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff5b0"/><stop offset=".48" stop-color="#ff9972"/><stop offset="1" stop-color="#ff198c"/></linearGradient>
      <clipPath id="bars"><path d="M760 4h140v49H760zm0 51h140v9H760zm0 12h140v7H760zm0 11h140v6H760zm0 11h140v5H760zm0 11h140v4H760z"/></clipPath>
      <pattern id="windows" width="14" height="16" patternUnits="userSpaceOnUse">
        <path fill="#8f88ff" d="M0 1h2v2H0zm4 0h2v2H4zm4 6h2v2H8zM4 12h2v2H4z"/>
        <path fill="#49dafa" d="M0 7h2v2H0zm8 5h2v2H8z"/><path fill="#ec6abe" d="M8 1h2v2H8zM0 12h2v2H0z"/>
      </pattern>
      <pattern id="stars" width="171" height="43" patternUnits="userSpaceOnUse">
        <path d="M7 7h1m53 23h2m27 9h1m7-31h1m46 14h1m-111-8h1" stroke="#fff" stroke-width="1.3"/>
      </pattern>
      <linearGradient id="bay"><stop stop-color="#140e38"/><stop offset=".58" stop-color="#17104c"/><stop offset=".74" stop-color="#632385"/><stop offset=".9" stop-color="#181044"/></linearGradient>
    </defs>
    <path fill="url(#dusk)" d="M0 0h1120v144H0z"/>
    <ellipse cx="830" cy="83" rx="313" ry="117" fill="url(#haze)"/>
    <path d="M0 0h1120v92H0z" fill="url(#stars)" opacity=".65"/>
    <path d="m634 28 86-25-79 25zM487 55l52-17-47 17zm450-28 67-21-61 21z" fill="#9bdbff" class="city-light"/>
    <circle cx="830" cy="65" r="50" fill="url(#sun)" clip-path="url(#bars)"/>
    <path d="M360 110V75h20V58h19v18h44V52h9v19h23V48h16v30h47V57h32v28h24V60h10v28h50V55h12v9h35V74h14V62h14v13h13V55h5v17h9v-9h9v31h8V75h12v9h8v-6h6v18h11V90h6v12h21V92h11v-6h9v-8h6v11h11V66h10v16h25V60h23V44h14v28h19V55h24V45h9v21h50V55h32v55z" fill="#531d89" opacity=".8"/>
    ${city}
    <path d="M0 112v-6h384V82h50v15h49V76h27v23h40V81h40v13h31V74h23v18h28V79h28v22h14V89h24v9h24v7h11v-9h20v10h12v-4h10v7h35v-9h16v-5h31V92h18V80h18v18h28V75h47V57h30v28h32V70h44v43Z" fill="#0a0b28"/>
    <path d="M484 81h24m46 3h52m62 9h29m65 15h32m109-9h15m-3-12h20m44-9h13m15-19h28" stroke="#fd57d7" stroke-width="2" class="city-light"/>
    <path d="M532 100h85m6-22h19m-19 4h19m-19 4h19m69 16h39m36 7h13m62 0h34m63-10h22m26-6h70m-70 4h70" stroke="#3eeaff" stroke-width="1.7" class="city-light"/>
    <path d="M0 111h1120v33H0z" fill="url(#bay)"/>
    <path d="M538 111h582M730 115h185m-126 5h94m-201 9h118m-8 6h101m-160 6h84" stroke="#8260ff"/>
    <path d="M780 112h94m-57 2h30m-56 3h54m-36 3h59m-71 3h28m8 1h16m-41 3h31m-11 3h38m-65 2h22m8 5h22m-38 4h21" stroke="#ff85d6" stroke-width="1.5" class="city-light"/>
    <path d="M542 115h111m11 0h46m-132 4h60m20 4h49m11-8h48m84 0h47m43 3h78m-63 6h90m-128 5h44m-398-1h90" stroke="#51ceff" class="city-light"/>
    <path d="M0 114h559l74 13h42l59 17H0zm1120-9h-72l-28 19h-54l-58 20h212z" fill="#090a21"/>
    <path d="M570 120h-64m102 8h-96m150 5h-76m428-5h95m-135 7h70" stroke="#9552ff" stroke-width="2"/>
    <g fill="#08091c" stroke="#c871ff" stroke-width="1.2" stroke-linejoin="round">
      <path d="M958 130q-8-2-7-14l3-13-3-9 6 3q5-2 10 0l5-4-1 10q5 11 4 24z"/>
      <path d="M970 126q17 4 20-6t10-4" stroke-width="4" stroke="#08091c" fill="none" stroke-linecap="round"/>
    </g>
  </svg>`;
}

function studioClouds() {
  const rainbow = ['#ffabc5','#ffcaad','#fff3ad','#a7ebdd','#b2d6ff','#d3bcff'].map((color,index) =>
    `<circle cx="757" cy="149" r="${125-index*9}" fill="none" stroke="${color}" stroke-width="10"/>`
  ).join('');
  return `<svg viewBox="0 0 1120 144">
    <defs>
      <linearGradient id="sorbet"><stop stop-color="#ffeaf2"/><stop offset=".58" stop-color="#ffe0ed"/><stop offset="1" stop-color="#d8ddff"/></linearGradient>
      <path id="puff" d="M-56 0q-9-24 18-27c2-28 51-39 61-5q39-9 37 32Z"/>
      <path id="shine" d="M0-13Q1-2 10 0Q1 2 0 13Q-1 2-10 0Q-1-2 0-13Z"/>
      <path id="heart" d="M0 10C-25-4-8-19 0-8C9-19 23-4 0 10Z"/>
      <g id="cheek"><ellipse rx="7" ry="4" fill="#ffabbc"/><path d="m-2-1-1 2m5-2-1 2" stroke="#fff1e7" stroke-width="1.4"/></g>
    </defs>
    <path fill="url(#sorbet)" d="M0 0h1120v144H0z"/>
    <g fill="#fff" opacity=".64">
      <use href="#puff" transform="translate(473 68) scale(.56)"/>
      <use href="#puff" transform="translate(574 48) scale(.29)"/>
      <use href="#puff" transform="translate(1032 55) scale(.57)"/>
      <use href="#puff" transform="translate(962 98) scale(.35)"/>
    </g>
    ${rainbow}
    <path d="M152 144Q219 77 303 126Q332 78 434 98Q488 57 536 98Q576 61 637 95Q671 83 692 127H880Q923 69 990 111Q1052 47 1120 78V144Z" fill="#fff3fa"/>
    <g fill="#fffdfc" stroke="#ffbed1" stroke-width="2.4" stroke-linejoin="round">
      <path d="M300 144Q338 98 410 129Q438 89 479 119Q511 99 542 126C550 86 617 85 630 119Q648 110 669 116C671 87 722 81 733 119Q760 108 770 118H900Q936 91 967 119Q986 104 1011 111C1035 55 1100 108 1097 120Q1111 112 1125 117V150H300Z"/>
    </g>
    <g fill="#ffdc74" stroke="#fff" stroke-width="2.8" stroke-linejoin="round">
      <use href="#shine" transform="translate(589 66) scale(1.28)"/>
      <use href="#shine" transform="translate(964 43)"/>
      <use href="#shine" transform="translate(711 83) scale(.8)"/>
      <use href="#shine" transform="translate(1091 24) scale(.85)"/>
      <use href="#shine" transform="translate(393 38) scale(.8)"/>
    </g>
    <g fill="#ff84ad" stroke="white" stroke-width="2.2" class="flying">
      <use href="#heart" transform="translate(655 36) rotate(-15)"/>
      <use href="#heart" transform="translate(934 68) rotate(15) scale(.65)"/>
      <use href="#heart" transform="translate(870 27) rotate(15) scale(.63)"/>
      <use href="#heart" transform="translate(524 84) rotate(10) scale(.53)"/>
    </g>
    <ellipse cx="830" cy="132" rx="131" ry="7" fill="#fce2ef"/>
    <g stroke="#814f50" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
      <path d="M906 120C947 126 916 92 940 93C961 97 946 139 907 130Z" fill="#ffc97e"/>
      <path d="M933 108l12 4m-17 8 7 7" stroke="#e89558" stroke-width="4"/>
      <path d="M844 129Q838 108 855 95H892Q919 104 911 129Z" fill="#ffcd88"/>
      <path d="M840 71Q837 32 862 54Q877 49 890 54Q916 31 913 72C935 120 824 124 837 79Z" fill="#ffd497"/>
      <path d="m845 65 1-10 10 5m40 0 11-5v10" fill="#ff989b" stroke="none"/>
      <path d="m868 55 2 6m6-7v9m8-8-2 6" stroke="#e89e61" stroke-width="4"/>
      <ellipse cx="876" cy="93" rx="26" ry="14" fill="#fff0d8" stroke="none"/>
      <path d="M859 79v3m34-3v3" stroke-width="5.5"/>
      <path d="M871 87q2 5 5 0q2 5 5 0m-38 2-10-1m11 6-9 2m75-7 10-1m-11 6 9 2" fill="none" stroke-width="2"/>
      <path d="M749 125Q739 91 774 91Q816 82 812 128Z" fill="#fffdf6"/>
      <path d="M748 62C715 8 753-3 768 50Q775 48 783 49C782-8 823 7 802 57C841 100 765 119 745 98Q727 80 748 62Z" fill="#fffdf6"/>
      <path d="M754 50q-11-24-13-22m53 13 4-16" stroke="#ffbfcc" stroke-width="7"/>
      <path d="M759 77v3m32-3v3" stroke-width="5.8"/>
      <path d="M770 82q5 9 10 0Z" fill="#fc8c9f" stroke-width="2"/>
      <path d="M795 57q-20-20-18 4 1 9 17 0 14 14 18 5 7-20-17-9Z" fill="#ff859f"/>
      <circle cx="795" cy="59" r="5" fill="#ffb2bc"/>
      <path d="M754 127q-9-2-15-10c-18-24 0-28 10-13l10 9" fill="#fffdf6"/>
      <path d="M774 126h96v5h-96z" fill="#ae9cce"/>
      <path d="M790 126l-6-33q-1-6 5-6h72q5 0 4 6l-5 33Z" fill="#a4e7da"/>
      <path d="M793 94h55" stroke="#e3fff4"/>
      <ellipse cx="774" cy="125" rx="11" ry="7" fill="#fffdf6"/>
      <ellipse cx="889" cy="125" rx="11" ry="7" fill="#fff0de"/>
    </g>
    <use href="#heart" transform="translate(825 108) scale(.65)" fill="white"/>
    <use href="#cheek" x="749" y="86"/><use href="#cheek" x="801" y="84"/>
    <use href="#cheek" x="851" y="88"/><use href="#cheek" x="901" y="88"/>
    <g fill="#fff">
      <circle cx="606" cy="35" r="4"/><circle cx="470" cy="85" r="3"/><circle cx="997" cy="67" r="4"/>
      <circle cx="681" cy="19" r="3"/><circle cx="1063" cy="75" r="3"/><circle cx="918" cy="22" r="4"/>
    </g>
  </svg>`;
}

function studioCamp() {
  const forest = (start,ground,count) => Array.from({length:count},(_,index) => {
    const scale = 1 + (index * 7 + start) % 3 * .5;
    return `<use href="#fir" transform="translate(${start + index*8} ${ground}) scale(${scale})"/>`;
  }).join('');
  return `<svg viewBox="0 0 560 72" shape-rendering="crispEdges">
    <defs>
      <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#29235e"/><stop offset=".56" stop-color="#7057b7"/><stop offset=".79" stop-color="#f59ac2"/></linearGradient>
      <pattern id="dust" width="81" height="27" patternUnits="userSpaceOnUse">
        <path d="M4 6h1v1H4zm26 4h1v1h-1zm24 11h1v1h-1zm17-17h1v1h-1z" fill="#fff9c8"/>
        <path d="M11 18h1v1h-1zm26 4h1v1h-1zm12-17h1v1h-1zm15 11h1v1h-1z" fill="#c6a6ff"/>
      </pattern>
      <path id="fir" d="M-1 0v-3h-6v-2h2v-2h2v-2h-2v-2h2v-2h1v-2h-1v-1h2v-4h2v4h2v1H2v2h1v2h2v2H3v2h2v2h2v2H1v3z"/>
      <path id="spark" d="M0-3h1v2h2v1H1v2H0V0h-2v-1h2z"/>
      <path id="cloud" d="M0 0v-2h6v-3h6v-3h9v2h5v3h9v2h6v1Z"/>
    </defs>
    <path d="M0 0h560v72H0z" fill="url(#twilight)"/>
    <path d="M0 0h560v44H0z" fill="url(#dust)"/>
    <g fill="#ffe69e" class="twinkle">
      <use href="#spark" x="317" y="14"/><use href="#spark" x="402" y="9"/><use href="#spark" x="465" y="26"/>
      <use href="#spark" x="247" y="21"/><use href="#spark" x="521" y="11"/>
    </g>
    <path fill="#fff0b9" d="M360 7h8v2h-4v2h-2v8h2v3h3v2h7v-2h2v-2h2v5h-2v2h-3v2h-13v-2h-3v-2h-2v-3h-2V14h2v-3h2V9h3Z"/>
    <g fill="#ad88de">
      <use href="#cloud" x="228" y="33"/><use href="#cloud" x="290" y="26"/>
      <use href="#cloud" x="372" y="35"/><use href="#cloud" x="473" y="19"/>
    </g>
    <path d="M198 61V46h57v-6h12v-5h9v-4h6v4h6v4h10v4h14v3h15v-5h7v-3h6v-4h10v4h7v4h10v4h20v-3h6v-4h8v-5h7v-4h12v4h8v4h9v4h13v-5h8v-5h9v5h8v3h10v4h20v-5h10v-4h22v3h28v23Z" fill="#57459b"/>
    <path d="M198 64V49h38v-6h14v4h12v4h12v4h18v-4h16v-3h6v-4h8v-3h6v4h8v3h6v4h15v4h13v-4h15v-3h14v-3h24v4h42v-6h9v-4h16v4h17v-6h18v4h18v3h19v19Z" fill="#343879"/>
    <g fill="#232857">${forest(237,63,12)}${forest(468,60,13)}</g>
    <path d="M280 56h112v10H280z" fill="#9875d6"/>
    <path d="M321 57h12m8 0h22m-30 3h9m4-1h10m-3 2h16m1-4h12m-82 5h32" stroke="#ffc9cf"/>
    <g fill="#161b42">${forest(194,69,14)}${forest(495,65,9)}
      <use href="#fir" transform="translate(368 63) scale(1.4)"/><use href="#fir" transform="translate(479 63) scale(2.6)"/>
      <use href="#fir" transform="translate(499 63) scale(1.5)"/>
    </g>
    <path d="M0 60h312v3h35v-2h27v-3h97v1h51v-3h38v16H0Z" fill="#121837"/>
    <path d="M263 60h49v2h-49zm84 1h27v-3h94v2h-86v3h-35zm122-2h50v2h-50z" fill="#51bf9e"/>
    <path d="M387 62V39h44v23Z" fill="#572c42"/>
    <path d="M390 43h39v3h-39zm0 5h39v3h-39zm0 5h39v3h-39zm0 5h39v2h-39z" fill="#ad5844"/>
    <path d="M415 31V19h8v12" fill="#281936"/>
    <path d="M417 29v-8h3v9" fill="#b95953"/>
    <path d="M381 44v-5h4v-3h4v-3h4v-3h4v-3h4v-3h18v3h3v3h3v3h3v3h3v3h4v5Z" fill="#241732"/>
    <path d="M385 40h3v-3h4v-3h4v-3h4v-3h3v-2h14v2h3v3h3v3h3v3h3v3h2v2h-46Z" fill="#dc5347"/>
    <path d="M385 40h3v-3h4v-3h4v-3h4v-3h3v-2h8v2h-4v3h-4v3h-4v3h-4v3h-4v2h-6z" fill="#ffb052"/>
    <path d="M403 61V46h12v15zm-12-13h9v9h-9zm26 0h9v9h-9z" fill="#24182e"/>
    <path d="M405 61V48h8v13zm-13-12h3v6h-3zm4 0h3v6h-3zm22 0h3v6h-3zm4 0h3v6h-3z" fill="#ffcd58"/>
    <path d="M404 61h10v2h-10zm-4 4h12v2h-12zm-6 4h14v2h-14z" fill="#e0854d"/>
    <path d="M419 16h3v-3h-3zm4-5h5V8h-5zm7-5h8V3h-8z" fill="#d2bcfc" opacity=".55"/>
    <g class="fire">
      <path d="M435 59v-7h2v-5h2v3h2v-7h2v5h2v4h2v7Z" fill="#ff6341"/>
      <path d="M438 60v-6h2v-3h2v3h2v6z" fill="#ffe875"/>
      <path d="M436 41h2v2h-2zm10-4h1v2h-1zm0 8h2v1h-2z" fill="#ffb144"/>
    </g>
    <path d="M433 60h16v2h-16zm3 4h10v1h-10z" fill="#d4734b"/>
    <path d="M454 61V48h2v2h6v-2h2v11h3v-4h2v6Z" fill="#0d0f26" stroke="#f7b277" stroke-width=".5"/>
    <path d="M455 53h2v2h-2zm5 0h2v2h-2Z" fill="#fff59e"/>
    <path d="M359 65h4v1h-4zm19-2h5v2h-5zm123-2h8v1h-8zm-37 4h4v2h-4zm-152 2h4v1h-4z" fill="#5ee3b2"/>
  </svg>`;
}
