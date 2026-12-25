import { GiChicken } from "react-icons/gi";
import { PiPlantFill } from "react-icons/pi";
import { IoFlame } from "react-icons/io5";
import { MdFavorite } from "react-icons/md";
import { IoPeople } from "react-icons/io5";

const values = [
  {
    icon: <GiChicken size={48} />,
    title: "QUALITY FIRST",
    description: "We use 100% real chicken and premium ingredients. No fillers. No shortcuts. Ever.",
  },
  {
    icon: <PiPlantFill size={48} />,
    title: "MADE FRESH DAILY",
    description: "Everything is made to order with fresh, real ingredients — because fresh just tastes better.",
  },
  {
    icon: <IoFlame size={48} />,
    title: "BOLD FLAVOR",
    description: "We don't hold back on flavor. Big, craveable taste in every bite.",
  },
  {
    icon: <MdFavorite size={48} />,
    title: "MADE FOR YOU",
    description: "You're at the heart of everything we do. From our kitchen to your neighborhood.",
  },
  {
    icon: <IoPeople size={48} />,
    title: "COMMUNITY DRIVEN",
    description: "We're proud to serve the communities we love and give back whenever we can.",
  },
];
function About() {
  return (
    <div>
      {/* Intro Section */}
      <div className="flex flex-col items-center justify-center py-10 px-4">

        {/* Tagline top */}
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          ★★★★★★★★★★★
        </p>

        {/* Main Title with decorative lines */}
        <div className="flex items-center gap-4">
          <h1
            className="text-5xl md:text-7xl font-black uppercase text-center leading-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
           A LITTLE BIT ABOUT US.<br />                                                                    
          </h1>
        </div>

        {/* Tagline bottom */}
        <div className="flex items-center gap-2 mt-2">
          <span className="text-red-600 text-lg">★★★★★★★★★★★★★</span>
        </div>

      </div>


      {/* Brand Story Section */}
      <div className="flex flex-col md:flex-row justify-between gap-10 px-6 md:px-16 py-10 max-w-6xl w-full mx-auto">

        {/* Left — Text */}
        <div className="flex-1">

          <h2 className="text-3xl font-black uppercase mb-2">Our Brand Story</h2>
          <div className="w-10 h-1 bg-red-600 mb-6" />

          <p className="text-gray-800 leading-relaxed mb-4">
            Crisp N Crunch started with a simple belief: that a chicken sandwich should be more than just a meal — it should be an experience.
          </p>

          <p className="text-gray-800 leading-relaxed mb-4">
            We set out to craft the perfect bite. One that's crispy on the outside, juicy on the inside, and made with real ingredients you can feel good about.
          </p>

          <p className="text-gray-800 leading-relaxed mb-6">
            From our hand-breaded chicken to our bold flavors and fresh, quality ingredients, <strong>every detail matters.</strong> Because you deserve food that's <strong>Made Fresh. Made Right.</strong>
          </p>

          <p className="text-red-600 text-xl" style={{ fontFamily: 'cursive' }}>
            Thanks for being part of our story. ♡
          </p>

        </div>

        {/* Right — Image */}
        <div className="flex-1">
          <img
            src="/src/assets/StoreFront.png"
            alt="Crisp N Crunch Storefront"
            className="w-full h-full object-cover rounded-2xl shadow-lg"
            onError={(e) => e.target.style.display = "none"}
          />
        </div>

      </div>

      {/* Our Values Section */}
      <div className="px-6 md:px-16 py-14 max-w-6xl mx-auto">

        {/* Heading */}
        <div className="flex items-center justify-center gap-3 mb-12">
          <span className="text-red-600 text-lg">★</span>
          <h2 className="text-3xl font-black uppercase tracking-wide">Our Values</h2>
          <span className="text-red-600 text-lg">★</span>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          {values.map(({ icon, title, description }, index) => (
            <div
              key={title}
              className={`flex flex-col items-center text-center px-4 last:col-span-2 md:last:col-span-1 ${
                index < values.length - 1 ? "md:border-r border-gray-200" : ""
              }`}
            >
              <div className="text-black mb-4">{icon}</div>
              <h3 className="text-red-600 font-black text-sm uppercase tracking-wide mb-2">{title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{description}</p>
            </div>
          ))}
        </div>

      </div>

      {/* Dark Background Section */}
      <div className="relative w-full overflow-hidden">
           <div
          className=" md:flex items-center justify-between relative min-h-[280px] p-6"
          style={{
            backgroundImage: "url('/src/assets/BlackBgBurgerAlt.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <h2 className="font-black text-4xl xl:text-5xl leading-tight text-white uppercase">
              MORE THAN A SANDWICH. IT'S
              <br />
              <span className="text-red-700">A WHOLE EXPERIENCE.</span>
            </h2>
        </div>
        
      </div>

    </div>
  );
}

export default About;