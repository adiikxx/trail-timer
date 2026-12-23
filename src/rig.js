'use strict';
const Rig = (() => {
  const a = 22 / 57.2958, ax = Math.sin(a), ay = -Math.cos(a), J = {
    hips: [null, 0, .96, 0], spine: ['hips', 0, 1.07, -.005], chest: ['spine', 0, 1.25, -.012], neck: ['chest', 0, 1.485, -.015], head: ['neck', 0, 1.57, .008],
  }, S = { lamp: ['head', 0, 1.685, .125], mouth: ['head', 0, 1.6, .115], lantern: ['chest', -.2, 1.2, -.3] };
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    Object.assign(J, {
      ['clav' + n]: ['chest', s * .03, 1.43, .005], ['arm' + n]: ['clav' + n, s * .185, 1.415, -.01],
      ['fore' + n]: ['arm' + n, s * (.185 + .285 * ax), 1.415 + .285 * ay, -.012], ['hand' + n]: ['fore' + n, s * (.185 + .535 * ax), 1.415 + .535 * ay, .004], ['fing' + n]: ['hand' + n, s * (.185 + .62 * ax), 1.415 + .62 * ay, .01],
      ['thigh' + n]: ['hips', s * .095, .93, 0], ['shin' + n]: ['thigh' + n, s * .1, .5, .012], ['foot' + n]: ['shin' + n, s * .105, .09, -.018], ['toe' + n]: ['foot' + n, s * .11, .028, .105],
    });
    S['grip' + n] = ['hand' + n, s * (.185 + .6 * ax), 1.415 + .6 * ay, .03];
  }
  const names = Object.keys(J), at = n => (J[n] || S[n]).slice(1);
  function make() {
    const root = new THREE.Group(), bones = {}, add = (n, p, o) => { const q = p ? at(p) : [0, 0, 0], w = at(n); o.name = n; o.position.set(w[0] - q[0], w[1] - q[1], w[2] - q[2]); (p ? bones[p] : root).add(o); bones[n] = o; };
    for (const n of names) add(n, J[n][0], new THREE.Bone()); for (const n in S) add(n, S[n][0], new THREE.Object3D());
    root.updateMatrixWorld(true); return { root, bones, skeleton: new THREE.Skeleton(names.map(n => bones[n])) };
  }
  return { J, S, names, at, make };
})();
