/* 本地汉化版：广告位留空（无广告、无外部请求）。result.js 会加载本文件以获取广告容器行为。 */
(function(){ 'use strict';
  // 广告容器保持为空且不占位；不发起任何网络请求。
  var ad = document.querySelector('.result-ad');
  if (ad) { ad.style.display = 'none'; }
})();
