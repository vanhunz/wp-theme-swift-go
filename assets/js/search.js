(function(){
  const qs = new URLSearchParams(location.search);
  const dest = qs.get('destination') || '';
  const dates = qs.get('dates') || '';
  const adults = Number(qs.get('adults') || '2');
  const children = Number(qs.get('children') || '0');
  const rooms = Number(qs.get('rooms') || '1');

  const title = document.getElementById('results-title');
  const sub = document.getElementById('results-sub');
  if (title) title.textContent = dest ? `Chỗ nghỉ tại ${dest}` : 'Chỗ nghỉ đề xuất';
  if (sub) sub.textContent = `${dates || 'Ngày linh hoạt'} · ${adults} NL, ${children} TE, ${rooms} phòng`;

  const items = [
    { id: 'skyline-hcm', name: 'Khách sạn Skyline', city: 'TP. HCM', type: 'hotel', rating: 9.0, price: 1250000, img: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200&auto=format&fit=crop' },
    { id: 'bienxanh-nhatrang', name: 'Resort Biển Xanh', city: 'Nha Trang', type: 'resort', rating: 8.7, price: 2050000, img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?q=80&w=1200&auto=format&fit=crop' },
    { id: 'doithong-dalat', name: 'Villa Đồi Thông', city: 'Đà Lạt', type: 'villa', rating: 9.3, price: 3450000, img: 'https://images.unsplash.com/photo-1601918774946-25832a4be0d6?q=80&w=1200&auto=format&fit=crop' },
    { id: 'cityheart-hanoi', name: 'City Heart Hotel', city: 'Hà Nội', type: 'hotel', rating: 8.2, price: 990000, img: 'https://images.unsplash.com/photo-1543489822-c49534f3271f?q=80&w=1200&auto=format&fit=crop' },
    { id: 'oceanview-danang', name: 'Oceanview Homestay', city: 'Đà Nẵng', type: 'homestay', rating: 8.0, price: 780000, img: 'https://images.unsplash.com/photo-1505692794403-34d4982f88aa?q=80&w=1200&auto=format&fit=crop' },
    { id: 'riverside-hue', name: 'Riverside Villa', city: 'Huế', type: 'villa', rating: 9.1, price: 2280000, img: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?q=80&w=1200&auto=format&fit=crop' },
  ];

  const list = document.getElementById('results-list');

  function formatVND(n){
    return n.toLocaleString('vi-VN') + '₫';
  }

  function render(data){
    if (!list) return;
    list.innerHTML = '';
    if (!data.length){
      list.innerHTML = '<div class="empty">Không tìm thấy kết quả phù hợp.</div>';
      return;
    }
    for (const it of data){
      const a = document.createElement('a');
      a.className = 'result-card';
      a.href = '#'; // placeholder for detail page
      a.setAttribute('data-price', String(it.price));
      a.setAttribute('data-rating', String(it.rating));
      a.setAttribute('data-type', String(it.type));
      a.innerHTML = `
        <img src="${it.img}" alt="${it.name}" loading="lazy" />
        <div class="result-body">
          <div class="result-title">${it.name}</div>
          <div class="result-sub">${it.city} · <span class="badge rating">${it.rating.toFixed(1)}</span></div>
          <div class="result-price"><strong>${formatVND(it.price)}</strong> / đêm</div>
        </div>
      `;
      list.appendChild(a);
    }
  }

  const priceMax = document.getElementById('priceMax');
  const priceMaxVal = document.getElementById('priceMaxVal');
  const ratingChecks = Array.from(document.querySelectorAll('.rating-check'));
  const typeChecks = Array.from(document.querySelectorAll('.type-check'));

  function priceText(v){ return Number(v).toLocaleString('vi-VN') + '₫'; }

  function getFilters(){
    const maxPrice = Number(priceMax.value);
    const minRating = ratingChecks.reduce((acc, el) => el.checked ? Math.max(acc, Number(el.value)) : acc, 0);
    const types = typeChecks.filter(el => el.checked).map(el => el.value);
    return { maxPrice, minRating, types };
  }

  function apply(){
    const { maxPrice, minRating, types } = getFilters();
    let data = items.filter(it => it.price <= maxPrice && it.rating >= minRating);
    if (types.length) data = data.filter(it => types.includes(it.type));

    const sortSel = document.getElementById('sort');
    switch (sortSel.value){
      case 'price-asc': data.sort((a,b) => a.price - b.price); break;
      case 'price-desc': data.sort((a,b) => b.price - a.price); break;
      case 'rating-desc': data.sort((a,b) => b.rating - a.rating); break;
      default: break;
    }
    render(data);
  }

  if (priceMax && priceMaxVal){
    priceMax.addEventListener('input', () => {
      priceMaxVal.textContent = priceText(priceMax.value);
      apply();
    });
    priceMaxVal.textContent = priceText(priceMax.value);
  }
  ratingChecks.forEach(el => el.addEventListener('change', apply));
  typeChecks.forEach(el => el.addEventListener('change', apply));
  document.getElementById('sort') && document.getElementById('sort').addEventListener('change', apply);

  apply();
})();
