import Mock from 'mockjs'
import memes from './memes.json'

Mock.mock('/mock/memes', 'get', {
  code: 200,
  data: memes
})
