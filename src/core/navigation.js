// Screens request navigation without importing the route table.
let navigate;
function setRouter(fn) {
  navigate = fn;
}
function go(page) {
  return navigate(page);
}

export { setRouter, go };
