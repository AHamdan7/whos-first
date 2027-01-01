// Everything drawn with Skia, as one part that's fetched after loadStage(): `const { InkSkia } = await import('../stage/all')`.
// Keep it to one part. What two late parts share is moved into the first download, and Skia is far too large for that.
export { Lane } from './Lane';
export { default as InkSkia } from '../ui/draw/InkSkia';
