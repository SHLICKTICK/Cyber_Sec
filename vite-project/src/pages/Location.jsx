import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaMotorcycle, FaCar } from "react-icons/fa";
import { TbNavigation } from "react-icons/tb";

const hoursData = [
  {
    icon: <FaClock size={28} />,
    label: "STORE HOURS",
    lines: [
      { day: "Monday – Thursday", time: "08:00 AM – 10:00 PM" },
      { day: "Friday – Saturday", time: "08:00 AM – 11:00 PM" },
      { day: "Sunday", time: "10:00 AM – 10:00 PM" },
    ],
  },
  {
    icon: <FaMotorcycle size={28} />,
    label: "DELIVERY HOURS",
    lines: [
      { day: "Monday – Sunday", time: "10:30 AM – 9:30 PM" },
      { day: "Hours may vary on holidays.", time: "" },
    ],
  },
  {
    icon: <FaCar size={28} />,
    label: "PICKUP HOURS",
    lines: [
      { day: "Monday – Sunday", time: "08:00 AM – 10:00 PM" },
      { day: "Skip the line and order ahead!", time: "" },
    ],
  },
  {
    icon: <FaPhone size={28} />,
    label: "PHONE ORDERS",
    lines: [
      { day: "Call us to place your order for pickup or delivery.", time: "" },
      { day: "014 465 4667", time: "", highlight: true },
    ],
  },
];


function Location() {
  return (
    <div>

      {/* Intro Section */}
      <div className="flex flex-col items-center justify-center py-10 px-4">
        <p className="text-red-600 font-bold tracking-[0.3em] text-sm uppercase mb-2">
          ★★★★★★★★★★★
        </p>
        <div className="flex items-center gap-4">
          <h1
            className="text-5xl md:text-7xl font-black uppercase text-center leading-tight"
            style={{ fontFamily: "'Bebas Neue', sans-serif" }}
          >
            OUR LOCATION
          </h1>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-red-600 text-lg">★★★★★★★★★★★★★</span>
        </div>
      </div>

      {/* Main Location Section */}
      <div className="flex flex-col md:flex-row gap-6 px-6 md:px-16 py-10 max-w-6xl mx-auto items-stretch">

        {/* Left — Store Card */}
        <div className="w-full md:w-[380px] bg-white rounded-2xl shadow-md overflow-hidden shrink-0">

          {/* Store Image */}
          <div className="relative">
            <img
              src="/src/assets/StoreFront.png"
              alt="Our Store"
              className="w-full h-[220px] object-cover"
            />
            {/* Badge */}
            <span className="absolute top-3 left-3 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-sm uppercase tracking-wide">
              Our Store
            </span>
          </div>

          {/* Store Info */}
          <div className="p-6 flex flex-col gap-4">

            {/* Name & Address */}
            <div className="flex items-start gap-3">
              <FaMapMarkerAlt className="text-red-600 mt-1 shrink-0" size={18} />
              <div>
                <h3 className="font-black uppercase text-lg">Crisp N Crunch</h3>
                <p className="text-gray-600 text-sm">123 Lekele Str</p>
                <p className="text-gray-600 text-sm">Ikageng Gate, Potchefstroom</p>
              </div>
            </div>

            <hr className="border-gray-200" />

            {/* Phone */}
            <div className="flex items-center gap-3">
              <FaPhone className="text-gray-700 shrink-0" size={16} />
              <p className="text-gray-700 text-sm">014 465 4667</p>
            </div>

            <hr className="border-gray-200" />

            {/* Email */}
            <div className="flex items-center gap-3">
              <FaEnvelope className="text-gray-700 shrink-0" size={16} />
              <p className="text-gray-700 text-sm">queries@crispandcrunch.com</p>
            </div>

            <hr className="border-gray-200" />

            {/* Get Directions Button */}
            
           <a href="https://www.google.com/maps/search/123+Lekele+Str+Ikageng+Gate+Potchefstroom"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black text-white font-bold uppercase py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-red-600 transition-colors mt-2"
            >
              <TbNavigation size={18} />
              Get Directions
            </a>

          </div>
        </div>

        {/* Right — Map */}
        <div className="flex-1 rounded-2xl overflow-hidden shadow-md min-h-[400px]">
          <iframe
            title="Store Location"
            src="https://www.openstreetmap.org/export/embed.html?bbox=27.040%2C-26.750%2C27.140%2C-26.680&layer=mapnik"
            width="100%"
            height="100%"
            style={{ border: 0, minHeight: "400px" }}
            allowFullScreen
            loading="lazy"
          />
        </div>

      </div>
      

      {/* Hours Section */}
      <div className="px-6 md:px-16 py-10 max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-md p-8">
          <div className="grid grid-cols-1 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-gray-200 gap-6 md:gap-0">

            {hoursData.map(({ icon, label, lines }) => (
              <div key={label} className="flex flex-col gap-4 px-6 first:pl-0 last:pr-0">

                {/* Icon + Label */}
                <div className="flex items-center gap-3">
                  <div className="text-black">{icon}</div>
                  <h3 className="text-red-600 font-black text-sm uppercase tracking-wide">{label}</h3>
                </div>

                {/* Hours Lines */}
                <div className="flex flex-col gap-2">
                  {lines.map(({ day, time, highlight }) => (
                    <div key={day}>
                      <p className={`text-sm ${highlight ? "text-red-600 font-black text-lg" : "text-gray-800"}`}>
                        {day}
                      </p>
                      {time && <p className="text-sm font-semibold text-gray-900">{time}</p>}
                    </div>
                  ))}
                </div>

              </div>
            ))}

          </div>
        </div>
      </div>



      {/* IMAGE BACKGROUND SECTION */}
     <div className=" md:flex items-center justify-between relative min-h-[280px] p-6 "
    style={{
      backgroundImage: "url('/src/assets/ComboOnTable.png')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }}>
      <h2 className="font-black text-4xl xl:text-5xl leading-tight text-black uppercase">
        MADE RIGHT.<br />
        <span className="text-red-700">MADE FRESH.</span>
      </h2>
    </div>


    </div>
  );
}

export default Location;