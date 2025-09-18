import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from 'react-toastify';
import image from '../assets/with.png'; // url of the 3d img

const Home = () => {
  const navigate = useNavigate();

  const handleLoginClick = () => {
    navigate("/auth");
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-white text-gray-900">
     
      
      <div className="absolute bottom-[-105px] left-[820px] w-full overflow-hidden">
        <svg
          viewBox="0 0 1200 300"
          className="w-full h-96 md:h-80 lg:h-[600px] transform -rotate-12"
          preserveAspectRatio="none"
        >
          <path
            d="M0,300 L0,200 Q300,50 600,120 T1200,80 L1200,300 Z"
            fill="url(#gradient)"
            opacity="0.8"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#9333EA" />
              <stop offset="50%" stopColor="#A855F7" />
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      
      <nav className="relative top-0 pt-12 flex justify-center items-center z-50 ">
        <h1 className="text-3xl font-bold tracking-tight">
          <span className="text-[#9333EA]">Friend</span>
          <span className="text-black">Pay</span>
        </h1>
      </nav>

      
      <div className="relative z-20 px-4 md:px-8 ">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-2 gap-16 items-center max-w-6xl">
         
          <div className="flex items-center justify-center mt-8 md:mt-0">
            <div className="relative w-full max-w-lg h-[650px] overflow-hidden rounded-lg">
              <img
                src={image}
                alt="A 3D object representing the idea of splitting expenses"
                className="w-full h-full object-cover "
              />
              
              <div className="absolute inset-0 bg-[#9333EA] opacity-10 blur-3xl rounded-full scale-75"></div>
            </div>
          </div>
          
          <div className="flex flex-col gap-8 text-center md:text-left mt-8 md:mt-16">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight text-gray-900 max-w-lg mx-auto md:mx-0">
              Organize your group expenses in one place.
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 font-light max-w-lg mx-auto md:mx-0 leading-relaxed">
              Keep track of your shared expenses and balances with friends.
            </p>
            <div className="flex justify-center md:justify-start mt-6">
              <button 
                onClick={handleLoginClick}
                className="flex items-center gap-3 bg-[#9333EA] text-white font-semibold px-10 py-4 rounded-full shadow-lg hover:bg-[#A855F7] transition-all duration-300 hover:shadow-xl hover:scale-105 text-lg"
              >
                Get Started <ArrowRight size={22} />
              </button>
            </div>
          </div>
         
          
          
        </div>
      </div>

      

    </div>
  );
};

export default Home;