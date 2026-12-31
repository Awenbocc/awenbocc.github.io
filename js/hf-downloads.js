// Hugging Face downloads of the datasets, read live from the Hugging Face API.
// Draws the total next to the pageview badge (#hf-downloads, on every page) and
// the per-dataset table (#hf-download-table, on /downloads/).
(function () {
  var datasets = [
    { id: 'BoKelvin/SLAKE', name: 'SLAKE' },
    { id: 'BoKelvin/GEMeX-VQA', name: 'GEMeX' },
    { id: 'BoKelvin/GEMeX-ThinkVG', name: 'GEMeX-RMCoT' },
    // SLAKE copies published by others
    { id: 'Voxel51/SLAKE', name: 'SLAKE (community copy)' },
    { id: 'mdwiratathya/SLAKE-vqa-english', name: 'SLAKE English (community copy)' }
  ];
  var fallback = '172,878+'; // total on 2026-12-31, kept if Hugging Face cannot be reached

  var slot = document.getElementById('hf-downloads');
  var table = document.getElementById('hf-download-table');
  if (!slot && !table) return;

  function apiUrl(id) {
    return 'https://huggingface.co/api/datasets/' + id +
      '?expand%5B%5D=downloadsAllTime&expand%5B%5D=downloads';
  }
  function format(number) { return number.toLocaleString('en-US'); }
  function sum(rows, key) {
    return rows.reduce(function (total, row) { return total + row[key]; }, 0);
  }

  var requests = datasets.map(function (dataset) {
    return fetch(apiUrl(dataset.id))
      .then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.json();
      })
      .then(function (data) {
        if (typeof data.downloadsAllTime !== 'number') throw new Error('no count');
        return data;
      });
  });
  var all = Promise.all(requests);

  function drawBadge() {
    function part(text, background) {
      var span = document.createElement('span');
      span.textContent = text;
      span.style.cssText = 'display:inline-block;padding:0 6px;color:#fff;background:' + background;
      return span;
    }
    var badge = document.createElement('a');
    badge.href = '/downloads/';
    badge.title = 'All-time Hugging Face downloads, including community copies of SLAKE. Click for the breakdown.';
    badge.style.cssText = 'display:inline-block;vertical-align:top;margin-left:4px;height:20px;border-radius:3px;' +
      "overflow:hidden;white-space:nowrap;text-decoration:none;font:11px/20px Verdana,Geneva,'DejaVu Sans',sans-serif";
    var count = part(fallback, '#82828c');
    badge.appendChild(part('Hugging Face Downloads', '#555'));
    badge.appendChild(count);
    slot.appendChild(badge);

    // Keep the pageview badge on the same line height.
    var pageviews = slot.parentNode.querySelector('img[alt="Total pageviews"]');
    if (pageviews) pageviews.style.verticalAlign = 'top';

    all.then(function (rows) {
      count.textContent = format(sum(rows, 'downloadsAllTime'));
    }).catch(function () {}); // keep the fallback rather than show a partial sum
  }

  function drawTable() {
    function cell(row, className) {
      var td = document.createElement('td');
      if (className) td.className = className;
      row.appendChild(td);
      return td;
    }
    function link(parent, text, href) {
      var a = document.createElement('a');
      a.textContent = text;
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      parent.appendChild(a);
    }

    datasets.forEach(function (dataset, i) {
      var row = document.createElement('tr');
      var title = cell(row);
      link(title, dataset.name, 'https://huggingface.co/datasets/' + dataset.id);
      var repo = document.createElement('div');
      repo.textContent = dataset.id;
      repo.className = 'is-size-7 has-text-grey';
      repo.style.wordBreak = 'break-all'; // long repo names must not push the totals off a phone screen
      title.appendChild(repo);
      var month = cell(row, 'has-text-right');
      var total = cell(row, 'has-text-right');
      link(cell(row, 'has-text-right'), 'raw number', apiUrl(dataset.id));
      month.textContent = total.textContent = '…';
      table.appendChild(row);

      requests[i].then(function (data) {
        month.textContent = format(data.downloads);
        total.textContent = format(data.downloadsAllTime);
      }).catch(function () {
        month.textContent = total.textContent = 'unavailable';
      });
    });

    all.then(function (rows) {
      document.getElementById('hf-total-month').textContent = format(sum(rows, 'downloads'));
      document.getElementById('hf-total-all').textContent = format(sum(rows, 'downloadsAllTime'));
    }).catch(function () {}); // no total unless every dataset answered
  }

  if (slot) drawBadge();
  if (table) drawTable();
  all.catch(function () {});
})();
