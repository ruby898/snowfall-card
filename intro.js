// Unified 3.9s 3D Gaussian particle coalescence:
// All splats begin together as one luminous swirling stardust cloud, then
// coalesce together into the tree, dancing bunny & fox, gifts, and snow pedestal.
const OPENING=3.9, IGNITION=3.25;
function ease(u){u=clamp(u);return u*u*(3-2*u)}
function easeOut(u){u=clamp(u);return 1-(1-u)**3}
function ramp(t,a,b){return ease((t-a)/(b-a))}
