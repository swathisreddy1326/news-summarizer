const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = 5000;

// NEWS API

app.get('/api/news', async (req, res) => {

  try {

    const response = await axios.get(
      'https://newsapi.org/v2/top-headlines?country=us&pageSize=8&apiKey=2db640f79f7f46feb9cc5d3588a7fd92'
    );

    res.json(response.data.articles);

  } catch (error) {

    res.status(500).json({
      error: 'Failed to fetch news'
    });

  }

});

// AI SUMMARY

app.post('/api/summarize', async (req, res) => {

  const { text } = req.body;

  const summary =
    text.length > 120
      ? text.substring(0, 120) + '...'
      : text;

  res.json({
    summary: summary
  });

});

// SERVER

app.listen(PORT, () => {

  console.log(
    `CloudBrief API running on http://localhost:${PORT}`
  );

});