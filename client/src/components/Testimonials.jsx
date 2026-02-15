import { useState } from "react";
import { FaQuoteLeft, FaStar, FaGraduationCap, FaBriefcase, FaLaptopCode } from "react-icons/fa";

const testimonials = [
  {
    name: "Mohit Kumar",
    role: "Frontend Developer @ TechCorp",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    feedback:
      "These tutorials helped me transition from a beginner to a professional developer. The step-by-step approach and practical examples were exactly what I needed to build my skills and land my dream job.",
    stars: 5,
    course: "JavaScript & React",
    achievement: "Landed a developer job after 6 months of learning"
  },
  {
    name: "Ananya Sharma",
    role: "Data Scientist",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    feedback:
      "The Python tutorials were comprehensive and well-structured. I went from knowing basic programming to implementing machine learning algorithms. The real-world examples helped me understand complex concepts easily.",
    stars: 5,
    course: "Python & Data Science",
    achievement: "Built 3 portfolio projects that impressed employers"
  },
  {
    name: "Rakesh Shetty",
    role: "Full Stack Developer",
    avatar: "https://randomuser.me/api/portraits/men/47.jpg",
    feedback:
      "For everyone who wants to level up their coding skills - this platform is incredible! The tutorials are beginner-friendly yet cover advanced concepts in depth. I love that all the quality content is available for free.",
    stars: 5,
    course: "Full Stack Development",
    achievement: "Started freelancing after completing MERN stack tutorials"
  },
];

export default function Testimonials() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  return (
    <section className="py-16 px-4 bg-gradient-to-b from-white to-purple-50 dark:from-gray-900 dark:to-purple-900/20">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3 text-gray-900 dark:text-white">
            Success Stories
          </h2>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            See how our tutorials have helped learners achieve their goals and advance their careers
          </p>
        </div>

        {/* Featured Testimonial */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
          <div className="flex flex-col md:flex-row">
            {/* Left Column - Image & Info */}
            <div className="w-full md:w-2/5 bg-purple-600 p-8 text-white flex flex-col justify-between">
              <div className="text-center md:text-left">
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto md:mx-0 border-4 border-white/30">
                  <img 
                    src={testimonials[activeTestimonial].avatar} 
                    alt={testimonials[activeTestimonial].name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://via.placeholder.com/150?text=User";
                    }}
                  />
                </div>
                <h3 className="text-xl font-bold mt-4">{testimonials[activeTestimonial].name}</h3>
                <p className="text-purple-200">{testimonials[activeTestimonial].role}</p>
                
                {/* Stars */}
                <div className="flex items-center justify-center md:justify-start mt-2">
                  {[...Array(5)].map((_, i) => (
                    <FaStar key={i} className={`${i < testimonials[activeTestimonial].stars ? "text-yellow-400" : "text-gray-400"} mr-1`} />
                  ))}
                </div>
              </div>
              
              <div className="mt-8 bg-purple-700/30 p-4 rounded-lg">
                <div className="flex items-center text-purple-200 mb-2">
                  <FaLaptopCode className="mr-2" />
                  <span className="text-sm font-medium">Completed: {testimonials[activeTestimonial].course}</span>
                </div>
                <div className="flex items-center text-white">
                  <FaGraduationCap className="mr-2" />
                  <span className="text-sm">{testimonials[activeTestimonial].achievement}</span>
                </div>
              </div>
            </div>
            
            {/* Right Column - Testimonial Content */}
            <div className="w-full md:w-3/5 p-8">
              <FaQuoteLeft className="text-3xl text-purple-500 dark:text-purple-400 mb-4" />
              <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
                {testimonials[activeTestimonial].feedback}
              </p>
              
              {/* Navigation Dots */}
              <div className="flex items-center justify-center mt-8">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveTestimonial(index)}
                    className={`w-3 h-3 mx-1 rounded-full transition-all ${
                      activeTestimonial === index 
                        ? "bg-purple-600" 
                        : "bg-gray-300 dark:bg-gray-600 hover:bg-purple-400"
                    }`}
                    aria-label={`View testimonial ${index + 1}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-16 max-w-4xl mx-auto">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">15,000+</div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">Successful Students</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">250+</div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">Detailed Tutorials</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">12</div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">Technology Tracks</div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md text-center">
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">4.8/5</div>
            <div className="text-gray-600 dark:text-gray-400 mt-1">Average Rating</div>
          </div>
        </div>
      </div>
    </section>
  );
}
