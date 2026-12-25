import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination, EffectCoverflow } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
import 'swiper/css/effect-coverflow'

const slides = [
  {
    id: 1,
    tag: "Made Fresh. Made Right.",
    title: "MADE FOR YOU.",
    subtitle: "★ Crispy. Juicy. Unforgettable. ★",
    image: "/src/assets/ChickenSandwich.png"
  },
  {
    id: 2,
    tag: "Fresh. Hand-Wrapped. Flavor-Packed.",
    title: "TRY OUR WRAPS.",
    subtitle: "★ Bold. Fresh. Delicious. ★",
    image: "/src/assets/Wraps.png"
  },
  {
    id: 3,
    tag: "Loaded. Cheesy. Irresistible.",
    title: "LOADED FRIES.",
    subtitle: "★ Crispy. Cheesy. Addictive. ★",
    image: "/src/assets/LoadedFries.png"
  },
  {
    id: 4,
    tag: "Crispy on the Outside. Juicy Inside.",
    title: "CHICKEN TENDERS.",
    subtitle: "★ Classic. Spicy. Honey Mustard. ★",
    image: "/src/assets/Tenders.png"
  },
  {
    id: 5,
    tag: "Bold Flavors. Fresh Bowls.",
    title: "RICE BOWLS.",
    subtitle: "★ Teriyaki. Buffalo. BBQ. ★",
    image: "/src/assets/TeriyakiBowl.png"
  },
]

function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const activeSlide = slides[activeIndex] || slides[0]

  return (
    <section className="w-full bg-white py-12 overflow-hidden">

      {/* Text above carousel - changes with active slide */}
      <div className="text-center mb-8 px-6">
        <p className="text-red-600 font-bold tracking-widest uppercase text-sm mb-2">
          {activeSlide.tag}
        </p>
        <h1 className="text-5xl md:text-7xl font-black uppercase leading-tight text-black mb-3">
          {activeSlide.title}
        </h1>
        <p className="text-gray-500 font-medium tracking-widest uppercase text-sm mb-6">
          {activeSlide.subtitle}
        </p>
      </div>

      {/* Carousel */}
      <Swiper
        modules={[Autoplay, Pagination, EffectCoverflow]}
        effect="coverflow"
        centeredSlides={true}
        slidesPerView={3}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        coverflowEffect={{
          rotate: 0,
          stretch: 0,
          depth: 200,
          modifier: 1,
          slideShadows: false,
        }}
        pagination={{ clickable: false }}
        navigation={false}
        breakpoints={{
          0: { slidesPerView: 1 },
          640: { slidesPerView: 2 },
          768: { slidesPerView: 3 },
        }}
        className="w-full pb-12"
      >
        {slides.map((slide) => (
          <SwiperSlide key={slide.id} className="flex items-center justify-center">
            {({ isActive }) => (
              <div className={`transition-all duration-500 flex items-center justify-center
                ${isActive ? 'scale-100' : 'scale-45'}`}
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-64 h-64 md:w-96 md:h-96 object-contain drop-shadow-2xl"
                />
              </div>
            )}
          </SwiperSlide>
        ))}
      </Swiper>

      {/* View Menu Button */}
      <div className="flex justify-center mt-4">
        <Link
          to="/menu"
          className="bg-black text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-red-600 transition-colors cursor-pointer"
        >
          VIEW OUR MENU →
        </Link>
      </div>

    </section>
  )
}

export default HeroCarousel