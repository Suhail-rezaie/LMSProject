const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Tutorial = require("./models/Tutorial");

dotenv.config();

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Create a sample tutorial
const createSampleTutorial = async () => {
  try {
    // Delete any existing sample tutorial to avoid duplicates
    await Tutorial.deleteOne({ title: "JavaScript Fundamentals" });
    
    // Create a new tutorial with properly structured subtitles and topics
    const newTutorial = new Tutorial({
      title: "JavaScript Fundamentals",
      slug: "javascript-fundamentals",
      description: "Learn the core concepts of JavaScript programming language",
      difficulty: "beginner",
      subtitles: [
        {
          name: "Getting Started",
          description: "Introduction to JavaScript",
          topics: [
            {
              name: "Introduction to JavaScript",
              content: "<p>JavaScript is a powerful programming language that can add interactivity to a website.</p><pre><code class='language-javascript'>console.log('Hello, World!');</code></pre><p>Let's start learning!</p>",
              order: 0,
              estimatedTime: 10
            },
            {
              name: "Variables and Data Types",
              content: "<p>JavaScript has several data types:</p><ul><li>String</li><li>Number</li><li>Boolean</li><li>Object</li><li>Null</li><li>Undefined</li></ul><pre><code class='language-javascript'>let name = 'John';\nconst age = 30;\nlet isActive = true;</code></pre>",
              order: 1,
              estimatedTime: 15
            }
          ],
          order: 0
        },
        {
          name: "Core Concepts",
          description: "Essential JavaScript concepts",
          topics: [
            {
              name: "Functions",
              content: "<p>Functions are reusable blocks of code.</p><pre><code class='language-javascript'>function greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconst result = greet('John');\nconsole.log(result); // Hello, John!</code></pre>",
              order: 0,
              estimatedTime: 20
            },
            {
              name: "Arrays and Loops",
              content: "<p>Arrays store multiple values in a single variable.</p><pre><code class='language-javascript'>const fruits = ['Apple', 'Banana', 'Orange'];\n\nfor (let i = 0; i < fruits.length; i++) {\n  console.log(fruits[i]);\n}</code></pre>",
              order: 1,
              estimatedTime: 20
            }
          ],
          order: 1
        }
      ],
      tags: ["JavaScript", "Programming", "Web Development"],
      status: "published",
      isPublic: true,
      estimatedDuration: 65
    });

    const savedTutorial = await newTutorial.save();
    console.log("Sample tutorial created with ID:", savedTutorial._id);
    console.log("Tutorial details:", savedTutorial);
    console.log("Remember this ID to test your application!");
  } catch (error) {
    console.error("Error creating sample tutorial:", error);
  } finally {
    // Close the database connection
    mongoose.connection.close();
  }
};

// Run the function
createSampleTutorial(); 