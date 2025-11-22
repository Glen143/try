// components/Testimonials.js
import React from 'react';
import { motion } from 'framer-motion';
import { StarIcon } from "@heroicons/react/24/outline";

const Testimonials = ({ id = 'testimonials' }) => {
  const testimonials = [
    {
      name: "Demver Minon",
      program: "Academic Excellence Scholarship",
      testimonial: "The platform made applying so easy! I got approved in just 3 days and can now focus on my studies.",
      avatar: "https://philnews.ph/wp-content/uploads/2018/03/James-Reid.png"
    },
    {
      name: "Glenford Macasa",
      program: "Alumnus",
      testimonial: "Proud to have completed my scholarship journey — thank you eScholar!",
      avatar: "https://i.pinimg.com/736x/1e/62/8a/1e628a4ba8b9d908702e8b885a49338f.jpg"
    },
    {
      name: "Jamaica Rhea Bautista",
      program: "Arts & Culture Grant",
      testimonial: "The real-time tracking kept me informed throughout the process. No more waiting anxiously!",
      avatar: "https://aphrodite.gmanetwork.com/entertainment/photos/photo/the_many_looks_of_anne_curtis_that_proves_her_anne_curtis__1694228489.jpg"
    }
  ];

  return (
    <section id={id} className="py-20 bg-gray-50">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Success Stories
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Hear from students who transformed their education through our platform
          </p>

          {/* Approved, Scholarship, Documents, Uploaded, Students celebrating graduation */}
          <div className="mt-8 text-lg font-semibold text-blue-700">Approved Scholarship Documents Uploaded</div>
          <div className="mb-4 text-base text-gray-700">Students celebrating graduation</div>

          {/* Embedded video below the text */}
          <div className="flex justify-center mb-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-black">
                    <iframe
                      src="https://www.youtube.com/embed/k1Q760iP_Jo?rel=0&controls=1"
                    title="Bansud PESO Video (1)"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                    style={{ minHeight: 280 }}
                  ></iframe>
                </div>
                <div className="w-full aspect-video rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-black">
                    <iframe
                      src="https://www.youtube.com/embed/ZkEUnK4Af_c?rel=0&controls=1"
                    title="Students Celebrating Graduation (2)"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                    style={{ minHeight: 280 }}
                  ></iframe>
                </div>
              </div>
          </div>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              whileHover={{ y: -5 }}
              className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100"
            >
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                  <p className="text-sm text-blue-600">{testimonial.program}</p>
                </div>
              </div>
              <p className="text-gray-600 italic">"{testimonial.testimonial}"</p>
              <div className="flex gap-1 mt-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <StarIcon key={star} className="h-4 w-4 text-yellow-400 fill-current" />
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;