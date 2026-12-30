// Bounded max-heap: root is the largest retained travel time.
class MaxHeap {
  constructor() { this.items = []; }
  size() { return this.items.length; }
  peek() { return this.items[0] || null; }
  insert(item) {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const p = Math.floor((i - 1) / 2);
      if (this.items[p].time >= this.items[i].time) break;
      [this.items[p], this.items[i]] = [this.items[i], this.items[p]];
      i = p;
    }
  }
  extractMax() {
    if (!this.items.length) return null;
    const max = this.items[0], last = this.items.pop();
    if (this.items.length) {
      this.items[0] = last;
      let i = 0;
      while (true) {
        const l = 2 * i + 1, r = l + 1;
        let largest = i;
        if (l < this.items.length && this.items[l].time > this.items[largest].time) largest = l;
        if (r < this.items.length && this.items[r].time > this.items[largest].time) largest = r;
        if (largest === i) break;
        [this.items[i], this.items[largest]] = [this.items[largest], this.items[i]];
        i = largest;
      }
    }
    return max;
  }
}
module.exports = MaxHeap;
