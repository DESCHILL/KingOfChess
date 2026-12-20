import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { SiteNav } from "../components/SiteNav";
import { HeroBoard } from "../components/HeroBoard";
import { useReplay } from "../hooks/useReplay";
import { FAMOUS_GAME } from "../data/famousGame";
export const Landing = () => {
    const navigate = useNavigate();
    const { pieces, lastMove, moveText } = useReplay();
    return (<div className="relative app-shell overflow-hidden flex flex-col">

            <SiteNav />

            
            <main className="relative z-10 flex-1 w-full max-w-screen-xl mx-auto px-6 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

                
                <div>
                    <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight leading-none">
                        KingOfChess
                    </h1>
                    <p className="mt-6 text-lg lg:text-xl text-slate-600 max-w-md leading-relaxed">
                        Tạo phòng, mời bạn bè và cùng nhau chinh phục bàn cờ.
                    </p>
                    <div className="mt-10 flex flex-wrap items-center gap-5">
                        <Button onClick={() => navigate("/rooms", { viewTransition: true })}>Vào phòng chơi</Button>
                        <button onClick={() => navigate("/computer")} className="rounded-full border border-slate-300 bg-white/90 px-6 py-3 text-slate-700 shadow-sm hover:bg-slate-50">Chơi với máy</button>
                    </div>
                    <button onClick={() => navigate("/game")} className="text-sm text-emerald-700 mt-6 hover:underline">Ghép trận nhanh với người chơi khác →</button>
                </div>

                
                <figure className="w-full max-w-[480px] mx-auto">
                    <HeroBoard pieces={pieces} lastMove={lastMove}/>
                    <figcaption className="mt-4 flex items-baseline justify-between gap-4">
                        <span className="text-sm text-slate-600">
                            {FAMOUS_GAME.white} vs. {FAMOUS_GAME.black}, {FAMOUS_GAME.event}
                            <span className="block text-slate-500">The Game of the Century</span>
                        </span>
                        <span className="text-lg font-semibold text-slate-900 tabular-nums">
                            {moveText}
                        </span>
                    </figcaption>
                </figure>
            </main>
        </div>);
};
