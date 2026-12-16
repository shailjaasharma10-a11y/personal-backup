import { Search, MapPin, Calendar, Users, Filter } from "lucide-react";

export function DiscoverView() {
  const categories = [
    {
      name: "Sports",
      icon: "🎾",
      color: "bg-[#FFF4E5] text-[#A67C52]",
      border: "border-[#FFE1B5]",
    },
    {
      name: "Wellness",
      icon: "🧘",
      color: "bg-[#E8F3F1] text-[#2D5A42]",
      border: "border-[#CDE5E0]",
    },
    {
      name: "Social",
      icon: "☕",
      color: "bg-[#F3F0FF] text-[#6B4EFE]",
      border: "border-[#E9E4FF]",
    },
    {
      name: "Creative",
      icon: "🎨",
      color: "bg-[#FFE8E8] text-[#D84C4C]",
      border: "border-[#FFCACA]",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32 bg-white">
      <div className="px-6 pt-12 pb-4">
        <h1 className="text-3xl font-black text-brand-ink tracking-tight mb-6">
          Discover
        </h1>

        <div className="flex gap-2">
          <div className="flex-1 bg-brand-surface rounded-full flex items-center px-4 py-3 border border-brand-border focus-within:border-brand-primary transition-colors">
            <Search className="w-5 h-5 text-brand-muted shrink-0" />
            <input
              type="text"
              placeholder="Search games, challenges, people..."
              className="bg-transparent border-none outline-none flex-1 ml-2 text-[14px] font-medium placeholder:text-brand-muted"
            />
          </div>
          <button className="w-12 h-12 bg-brand-surface border border-brand-border rounded-full flex items-center justify-center shrink-0">
            <Filter className="w-5 h-5 text-brand-ink" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-6 -mx-6 px-6">
          {["All", "Sports", "Hobbies", "Fitness", "Social", "Wellness"].map(
            (cat, i) => (
              <button
                key={cat}
                className={`px-5 py-2 rounded-full font-bold text-[13px] whitespace-nowrap shrink-0 transition-colors ${i === 0 ? "bg-brand-ink text-white" : "bg-brand-surface text-brand-muted border border-brand-border"}`}
              >
                {cat}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="px-4 py-4 space-y-8">
        <section>
          <h3 className="text-lg font-bold text-brand-ink px-2 mb-3">
            Categories
          </h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar px-2 pb-2">
            {categories.map((category, i) => (
              <div
                key={i}
                className="flex flex-col items-center gap-2 cursor-pointer active:scale-95 transition-transform shrink-0"
              >
                <div
                  className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${category.color} border ${category.border} shadow-sm`}
                >
                  {category.icon}
                </div>
                <span className="text-[12px] font-bold text-brand-ink">
                  {category.name}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-lg font-bold text-brand-ink px-2 mb-3">
            Trending Nearby
          </h3>
          <div className="flex gap-4 overflow-x-auto no-scrollbar -mx-4 px-6 snap-x">
            {[
              {
                type: "Photography",
                title: "Weekend Photowalk",
                img: "1516035069371-29a1b244cc32",
                time: "Sun, 6:00 AM",
                loc: "Cubbon Park",
              },
              {
                type: "Badminton",
                title: "Weekend Smashers",
                img: "1622279457486-62dcc4a631d6",
                time: "Sat, 10:00 AM",
                loc: "Sector 44 Courts",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="w-[280px] shrink-0 snap-center bg-white rounded-[24px] border border-brand-border shadow-sm overflow-hidden pb-4"
              >
                <div className="h-32 bg-brand-primary-light w-full relative">
                  <img
                    src={`https://images.unsplash.com/photo-${item.img}?q=80&w=600&auto=format&fit=crop`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-brand-ink">
                    {item.type}
                  </div>
                </div>
                <div className="px-4 mt-3">
                  <h4 className="font-bold text-[16px] text-brand-ink mb-1">
                    {item.title}
                  </h4>
                  <p className="text-[12px] text-brand-muted font-medium flex items-center gap-1.5 mb-1">
                    <Calendar className="w-3.5 h-3.5" /> {item.time}
                  </p>
                  <p className="text-[12px] text-brand-muted font-medium flex items-center gap-1.5 mb-3">
                    <MapPin className="w-3.5 h-3.5" /> {item.loc}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((j) => (
                        <div
                          key={j}
                          className="w-7 h-7 rounded-full border-2 border-white bg-brand-surface overflow-hidden"
                        >
                          <img
                            src={`https://api.dicebear.com/7.x/notionists/svg?seed=${i}${j}`}
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-brand-primary bg-brand-primary-light px-2 py-1 rounded-md">
                      2 spots left
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="text-lg font-bold text-brand-ink px-2 mb-3">
            Company Challenges
          </h3>
          <div className="px-2">
            <div className="bg-brand-surface rounded-[20px] p-5 border border-brand-border flex items-center justify-between">
              <div>
                <h4 className="font-bold text-[15px] text-brand-ink mb-1">
                  30-Day Plank
                </h4>
                <p className="text-[12px] text-brand-muted font-medium">
                  Starts in 2 days
                </p>
              </div>
              <button className="bg-brand-ink text-white font-bold text-[13px] px-5 py-2.5 rounded-full hover:bg-black transition-colors">
                Join
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
