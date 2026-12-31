// Shows the all-time Hugging Face downloads of the datasets next to the pageview total.
// Used by the home site and by the project pages (they share the www.med-vqa.com domain).
(function () {
  var slot = document.getElementById('hf-downloads');
  if (!slot) return;

  var datasets = [
    'BoKelvin/SLAKE', 'BoKelvin/GEMeX-VQA', 'BoKelvin/GEMeX-ThinkVG',
    'Voxel51/SLAKE', 'mdwiratathya/SLAKE-vqa-english' // SLAKE copies published by others
  ];
  var fallback = '172,878+'; // total on 2026-12-31, kept if Hugging Face cannot be reached

  function part(text, background) {
    var span = document.createElement('span');
    span.textContent = text;
    span.style.cssText = 'display:inline-block;padding:0 6px;color:#fff;background:' + background;
    return span;
  }

  var badge = document.createElement('a');
  badge.href = 'https://huggingface.co/BoKelvin';
  badge.title = 'All-time Hugging Face downloads of SLAKE, GEMeX-VQA and GEMeX-RMCoT, ' +
    'including the community copies Voxel51/SLAKE and mdwiratathya/SLAKE-vqa-english';
  badge.style.cssText = 'display:inline-block;vertical-align:top;margin-left:4px;height:20px;border-radius:3px;' +
    "overflow:hidden;white-space:nowrap;text-decoration:none;font:11px/20px Verdana,Geneva,'DejaVu Sans',sans-serif";
  var count = part(fallback, '#82828c');
  badge.appendChild(part('Hugging Face Downloads', '#555'));
  badge.appendChild(count);
  slot.appendChild(badge);

  // Keep the pageview badge on the same line height.
  var pageviews = slot.parentNode.querySelector('img[alt="Total pageviews"]');
  if (pageviews) pageviews.style.verticalAlign = 'top';

  Promise.all(datasets.map(function (id) {
    return fetch('https://huggingface.co/api/datasets/' + id + '?expand%5B%5D=downloadsAllTime')
      .then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      })
      .then(function (data) {
        if (typeof data.downloadsAllTime !== 'number') throw new Error('no count');
        return data.downloadsAllTime;
      });
  })).then(function (counts) {
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    count.textContent = total.toLocaleString('en-US');
  }).catch(function () {}); // keep the fallback rather than show a partial sum
})();
