/* =========================================================
   Kadha — client stories (placeholder data: replace with real couples)
   Used by the Portfolio CDs and the story.html detail page.
   ========================================================= */
(() => {
  const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
  const P = {
    beach: '1519741497674-611481863552',
    bride: '1583939003579-730e3918a45a',
    chairs: '1522673607200-164d1b6ce486',
    shore: '1606216794074-735e91aa2c92',
    rings: '1465495976277-4387d4b0b4c6',
    palms: '1537633552985-df8429e8048b',
    balloons: '1511285560929-80b456fea0bc',
    hands: '1520854221256-17451cc331bf',
  };
  const all = Object.values(P);
  const gallery = (cover) => [cover, ...all.filter((p) => p !== cover)].slice(0, 7);

  const clients = [
    { slug: 'anjali-rahul', name: 'Anjali & Rahul', kind: 'Hindu wedding', place: 'Payyambalam, Kannur', date: 'January 2026', team: '2 photographers · 1 filmmaker', delivered: '650 photos · highlight film · album', cover: P.beach,
      quote: 'They felt like family by the end of the day. Every time we watch the film, we cry all over again.', source: 'Anjali, the bride',
      story: 'A sunrise muhurtham, a beach that would not stay quiet and two families who had waited years for this day. We followed the thaali, the tears and the long, loud sadya — and the quiet walk by the sea when it was all over.' },
    { slug: 'fathima-ameen', name: 'Fathima & Ameen', kind: 'Nikah & reception', place: 'Thalassery', date: 'February 2026', team: '2 photographers · 2 filmmakers', delivered: '800 photos · teaser · documentary', cover: P.chairs,
      quote: 'We never noticed the camera, yet they caught every glance. Our parents love the album more than we do!', source: 'Fathima & Ameen',
      story: 'An afternoon nikah under the old trees, mehendi stories told by aunts, and a reception that went on long after the lights came up. Gentle, joyful and full of family.' },
    { slug: 'maria-joel', name: 'Maria & Joel', kind: 'Church wedding', place: 'Iritty', date: 'December 2025', team: '2 photographers · 1 filmmaker', delivered: '700 photos · highlight film · album', cover: P.shore,
      quote: 'Calm, kind and incredibly talented. The pre-wedding shoot at the beach was pure magic.', source: 'Maria, the bride',
      story: 'A misty hill-town morning, a choir that made everyone cry and a minnukettu we will never forget. The day ended with the two of them by the water, finally alone.' },
    { slug: 'nila-arjun', name: 'Nila & Arjun', kind: 'Pre-wedding', place: 'Wayanad', date: 'November 2025', team: '1 photographer · 1 filmmaker', delivered: '180 photos · save-the-date reel', cover: P.palms,
      quote: 'They planned every location around the light. Our save-the-date reel went everywhere in the family groups.', source: 'Nila & Arjun',
      story: 'Two days in the hills chasing fog, tea gardens and golden hour. Less posing, more wandering — and a lot of laughing at their own jokes.' },
    { slug: 'sneha-vishnu', name: 'Sneha & Vishnu', kind: 'Temple wedding', place: 'Parassinikadavu', date: 'October 2025', team: '3 photographers · 2 filmmakers · drone', delivered: '1,100 photos · documentary · 2 albums', cover: P.balloons,
      quote: 'From the early-morning muhurtham to the last dance, they never missed a moment. The album is a treasure.', source: 'Sneha, the bride',
      story: 'Temple bells at dawn, a river of jasmine and a reception full of balloons and cousins. A big, bright, beautifully chaotic celebration.' },
    { slug: 'meera-aditya', name: 'Meera & Aditya', kind: 'Reception', place: 'Kannur', date: 'September 2025', team: '2 photographers · 1 filmmaker', delivered: '500 photos · highlight film', cover: P.hands,
      quote: 'Every candid is a memory we had forgotten we made. Thank you for seeing us so clearly.', source: 'Meera & Aditya',
      story: 'An evening of fairy lights, first dances and speeches that went on a little too long — in the best way. Small hands, held tight.' },
    { slug: 'ayesha-farhan', name: 'Ayesha & Farhan', kind: 'Engagement', place: 'Thalassery', date: 'August 2025', team: '1 photographer · 1 filmmaker', delivered: '300 photos · teaser', cover: P.rings,
      quote: 'Relaxed, fun and so professional. They made two very camera-shy people feel like film stars.', source: 'Ayesha & Farhan',
      story: 'Two shy people, one ring and a living room full of family. We kept it gentle and let the little moments carry the day.' },
    { slug: 'diya-karthik', name: 'Diya & Karthik', kind: 'Hindu wedding', place: 'Payyanur', date: 'May 2025', team: '2 photographers · 1 filmmaker', delivered: '750 photos · highlight film · album', cover: P.bride,
      quote: 'The getting-ready photos alone made us cry. It felt like they had known us for years.', source: 'Diya, the bride',
      story: 'Kasavu, gold and a bride who could not stop smiling. From the quiet morning at home to the last goodbye at the gate, a day full of grace.' },
  ].map((c) => ({ ...c, img, gallery: gallery(c.cover) }));

  window.KADHA = { clients, img };

  /* ---------- Render the story page (story.html?c=slug) ---------- */
  if (document.body.dataset.page !== 'story') return;
  const slug = new URLSearchParams(location.search).get('c');
  const i = Math.max(0, clients.findIndex((c) => c.slug === slug));
  const c = clients[i];
  const next = clients[(i + 1) % clients.length];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  document.title = `${c.name} — Kadha Wedding Stories`;
  const hero = $('.story-hero__img');
  hero.src = img(c.cover, 1800);
  hero.alt = c.name;
  $('.story-hero__kind').textContent = `${c.kind} · ${c.place}`;
  $('.story-hero__name').textContent = c.name;
  $('.story-hero__when').textContent = c.date;
  $('.story-crumb').textContent = c.name;

  const facts = [['Ceremony', c.kind], ['Venue', c.place], ['Date', c.date], ['Team', c.team], ['Delivered', c.delivered]];
  $('.story-facts').innerHTML = facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('.story-text').textContent = c.story;
  $('.story-quote p').textContent = `“${c.quote}” — ${c.source}`;

  $('#gallery').innerHTML = c.gallery.map((id, k) =>
    `<figure class="g-item reveal${k % 3 === 1 ? ' tall' : ''}" data-title="${esc(c.name)}" data-place="${esc(c.place)}"><img src="${img(id, 900)}" alt="${esc(c.name)} — photo ${k + 1}" loading="lazy" /></figure>`
  ).join('');

  const link = $('.story-next__link');
  link.href = `story.html?c=${next.slug}`;
  $('.story-next__text strong').textContent = next.name;
  $('.story-next__disc .cd__face').style.backgroundImage = `url("${img(next.cover, 400)}")`;
})();
