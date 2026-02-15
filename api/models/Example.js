const mongoose = require("mongoose");

const exampleSchema = new mongoose.Schema({
  language: {
    type: String,
    required: true,
  },
  sections: [
    {
      name: String,
      examples: [
        {
          name: String,
          content: String,
        },
      ],
    },
  ],
});

const Example = mongoose.model("Example", exampleSchema);

module.exports = Example;