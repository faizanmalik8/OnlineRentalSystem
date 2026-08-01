"use client";

import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import Image from "next/image";

export default function ReviewsCarousel() {
  const reviews = [
    {
      name: "Ahmed Khan",
      text: "Excellent service and very clean vehicles. The booking process was simple and the staff were very professional.",
    },
    {
      name: "Usman Ali",
      text: "Highly recommended. Great prices and the car was delivered exactly on time.",
    },
    {
      name: "Sarah Malik",
      text: "Very smooth experience from booking to return. I will definitely rent again.",
    },
    {
      name: "Bilal Hussain",
      text: "Professional team with reliable vehicles. Everything exceeded my expectations.",
    },
    {
      name: "Fatima Noor",
      text: "Fantastic customer support and excellent vehicle condition. Thank you for making our trip comfortable.",
    }
  ];

  // Duplicate for infinite scroll effect
  const repeatedReviews = [...reviews, ...reviews, ...reviews];

  return (
    <section id="reviews" className="py-24 bg-[#0a0a0a] overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">What Our <span className="text-primary italic">Customers Say</span></h2>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Don't just take our word for it. Read what our satisfied clients have to say about their experience with Balouch Rent A Car.
          </p>
        </motion.div>
      </div>

      <div className="relative w-full overflow-hidden flex group">
        {/* Left/Right Fades */}
        <div className="absolute top-0 left-0 bottom-0 w-32 bg-gradient-to-r from-[#0a0a0a] to-transparent z-10" />
        <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-[#0a0a0a] to-transparent z-10" />

        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 40,
            ease: "linear",
            repeat: Infinity,
          }}
          className="flex gap-6 w-max px-6 hover:[animation-play-state:paused]"
        >
          {repeatedReviews.map((review, index) => (
            <div
              key={index}
              className="glass-panel p-8 rounded-2xl w-[350px] md:w-[450px] flex-shrink-0 relative group-hover:opacity-50 hover:!opacity-100 transition-opacity duration-300"
            >
              <Quote className="absolute top-6 right-6 w-12 h-12 text-primary/10 rotate-180" />
              <div className="flex text-primary mb-6">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} className="w-5 h-5 fill-current" />
                ))}
              </div>
              <p className="text-gray-300 text-lg leading-relaxed mb-8 relative z-10">
                "{review.text}"
              </p>
              <div className="flex items-center gap-4 mt-auto">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xl border border-primary/30">
                  {review.name.charAt(0)}
                </div>
                <div className="font-bold text-white text-lg">{review.name}</div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
