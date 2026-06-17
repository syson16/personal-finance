'use strict'

const path = require('path')
const autoprefixer = require('autoprefixer')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')

const lessonPages = [
  {
    filename: 'index.html',
    template: './src/index.html',
    entryName: 'gamblersRuin',
    entryPath: './src/js/gamblers-ruin.js'
  },
  {
    filename: 'compound-interest.html',
    template: './src/pages/compound-interest.html',
    entryName: 'compoundInterest',
    entryPath: './src/js/compound-interest.js'
  },
  {
    filename: 'growth-comparison.html',
    template: './src/pages/growth-comparison.html',
    entryName: 'growthComparison',
    entryPath: './src/js/growth-comparison.js'
  },
  {
    filename: 'volatility-drag.html',
    template: './src/pages/volatility-drag.html',
    entryName: 'volatilityDrag',
    entryPath: './src/js/volatility-drag.js'
  },
  {
    filename: 'drawdown-recovery.html',
    template: './src/pages/drawdown-recovery.html',
    entryName: 'drawdownRecovery',
    entryPath: './src/js/drawdown-recovery.js'
  },
  {
    filename: 'get-rich-once.html',
    template: './src/pages/get-rich-once.html',
    entryName: 'getRichOnce',
    entryPath: './src/js/get-rich-once.js'
  },
  {
    filename: 'sequence-of-returns.html',
    template: './src/pages/sequence-of-returns.html',
    entryName: 'sequenceOfReturns',
    entryPath: './src/js/sequence-of-returns.js'
  },
  {
    filename: 'ergodicity.html',
    template: './src/pages/ergodicity.html',
    entryName: 'ergodicity',
    entryPath: './src/js/ergodicity.js'
  },
  {
    filename: 'prospect-theory.html',
    template: './src/pages/prospect-theory.html',
    entryName: 'prospectTheory',
    entryPath: './src/js/prospect-theory.js'
  },
  {
    filename: 'loss-aversion.html',
    template: './src/pages/loss-aversion.html',
    entryName: 'lossAversion',
    entryPath: './src/js/loss-aversion.js'
  },
  {
    filename: 'anchoring-bias.html',
    template: './src/pages/anchoring-bias.html',
    entryName: 'anchoringBias',
    entryPath: './src/js/anchoring-bias.js'
  }
]

module.exports = {
  mode: 'development',
  entry: {
    main: './src/js/main.js',
    ...Object.fromEntries(lessonPages.map((page) => [page.entryName, page.entryPath]))
  },
  output: {
    filename: '[name].js',
    chunkFilename: '[name].js',
    path: path.resolve(__dirname, 'dist')
  },
  optimization: {
    splitChunks: {
      chunks: 'all'
    }
  },
  devServer: {
    static: path.resolve(__dirname, 'dist'),
    port: 8080,
    hot: true
  },
  plugins: [
    ...lessonPages.map((page) => new HtmlWebpackPlugin({
      filename: page.filename,
      template: page.template,
      chunks: ['main', page.entryName]
    })),
    new MiniCssExtractPlugin({ filename: 'main.css' }),
    new CopyWebpackPlugin({
      patterns: [
          { from: 'src/asset' }
      ]
    })
  ],
  module: {
    rules: [
      {
        test: /\.(scss)$/,
        use: [
          {
            // Emits CSS as a real file so it can load before the JS bundle.
            loader: MiniCssExtractPlugin.loader
          },
          {
            // Interprets `@import` and `url()` like `import/require()` and will resolve them
            loader: 'css-loader'
          },
          {
            // Loader for webpack to process CSS with PostCSS
            loader: 'postcss-loader',
            options: {
              postcssOptions: {
                plugins: [
                  autoprefixer
                ]
              }
            }
          },
          {
            // Loads a SASS/SCSS file and compiles it to CSS
            loader: 'sass-loader',
            options: {
              sassOptions: {
                silenceDeprecations: [
                  'color-functions',
                  'global-builtin',
                  'import',
                  'if-function'
                ]
              }
            }
          }
        ]
      }
    ]
  }
}
