// Ends the early-bird offer on time, before first paint: after the date below, <html> gets
// data-eb-ended and src/styles/brand.css hides every [data-eb="on"] element and shows its
// [data-eb="off"] counterpart. No rebuild or deploy needed. Loaded from index.html as an
// external file (the CSP allows no inline scripts).
// Must match EARLY_BIRD_UNTIL in src/content/thespark.ts (end of 6 December 2026, Lisbon time).
;(function () {
  var end = Date.parse('2026-12-07T00:00:00Z')
  var stop = function () {
    document.documentElement.setAttribute('data-eb-ended', '')
  }
  var left = end - Date.now()
  if (left <= 0) stop()
  // A page left open across midnight switches over too.
  else if (left < 2147483647) setTimeout(stop, left)
})()
