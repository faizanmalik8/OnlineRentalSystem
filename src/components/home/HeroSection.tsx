"use client";

import { motion } from "framer-motion";
import { ArrowRight, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function HeroSection({ whatsappNumber }: { whatsappNumber: string }) {
  return (
    <section id="home" className="relative h-screen min-h-[600px] w-full overflow-hidden flex items-center justify-center">
      {/* Background Image with Parallax & Dark Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        {/* Desktop Image */}
        <div className="hidden md:block absolute inset-0">
          <Image
            src="/hero.webp"
            alt="Premium Rental Car"
            fill
            priority
            className="object-contain object-center"
          />
        </div>
        {/* Mobile Image */}
        <div className="block md:hidden absolute inset-0">
          <Image
            src="/heromobile.webp"
            alt="Premium Rental Car"
            fill
            priority
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/50 to-[#0a0a0a] z-10" />
      </div>

      {/* Content */}
      <div className="relative z-20 max-w-7xl mx-auto px-6 w-full text-center md:text-left mt-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-3xl"
        >
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6"
          >
            Drive with <span className="text-primary italic">Confidence</span>
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl leading-relaxed"
          >
            Experience luxury and comfort through our premium fleet of well-maintained vehicles. Whether for business, family travel, or special occasions, Balouch Rent A Car delivers reliable service and a seamless booking experience.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="flex flex-col sm:flex-row items-center gap-4 md:gap-6 justify-center md:justify-start"
          >
            <Link
              href="#fleet"
              className="group flex items-center gap-3 bg-primary text-primary-foreground px-8 py-4 rounded-full font-bold text-lg overflow-hidden transition-transform hover:scale-105 shadow-[0_0_30px_rgba(234,179,8,0.3)] w-full sm:w-auto justify-center"
            >
              <span>Browse Our Fleet</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Decorative floating element */}
      <motion.div
        animate={{ 
          y: [0, -20, 0],
          rotate: [0, 5, 0]
        }}
        transition={{ 
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-1/4 right-10 md:right-1/4 w-32 h-32 bg-primary/10 rounded-full blur-3xl z-10"
      />
    </section>
  );
}
