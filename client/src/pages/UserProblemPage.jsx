import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";
import ProblemList from "./ProblemList";

const UserProblemPage = () => {
  const { id } = useParams();

  return (
    <>
      <div className="sticky top-0 z-50">
        <Navbar />
      </div>
      <div className="flex pt-[8rem] md:pt-[9rem] bg-gray-100 dark:bg-gray-900 h-screen overflow-hidden">
        <Sidebar tutorialId={id} />
        <main className="w-3/4 p-8 bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-y-auto h-screen scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800">
          <ProblemList tutorialId={id} />
        </main>
      </div>
      <Footer />
    </>
  );
};

export default UserProblemPage;
