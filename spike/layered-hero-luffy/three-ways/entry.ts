import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
(window as any).drawHero = (ctx: CanvasRenderingContext2D, o: any) => drawHeroCombatSprite(ctx, o);
