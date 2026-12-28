export function scene(id, title, type, bg, cast, words, to = 0) {
  return {
    id,
    title,
    type,
    bg,
    cast: cast.map(([who, x, size = 85]) => ({ who, x, size })),
    lines: words.map(([who, text]) => ({ who, text })),
    to,
    question: '',
    options: [],
  }
}
export function example() {
  const s = [
    scene(
      1,
      'Giờ chia nhóm',
      'talk',
      0,
      [
        [2, 76, 92],
        [0, 19, 72],
      ],
      [
        [-1, 'Trong giờ hoạt động nhóm, cả lớp cùng làm áp phích.'],
        [2, 'Các em hãy chọn nhóm của mình nhé!'],
      ],
      2,
    ),
    scene(
      2,
      'Xin vào nhóm',
      'talk',
      0,
      [
        [0, 21, 89],
        [1, 80, 79],
      ],
      [[0, 'Mình tham gia cùng được không?']],
      3,
    ),
    scene(
      3,
      'Minh sẽ làm gì?',
      'choice',
      0,
      [
        [0, 21, 88],
        [1, 79, 88],
      ],
      [[1, 'Nhóm này không cần bạn đâu.']],
    ),
    scene(
      4,
      'Nói ra cảm xúc',
      'effect',
      0,
      [
        [0, 24, 89],
        [1, 83, 73],
      ],
      [
        [0, 'Mình thấy buồn. Mình có thể cùng làm với các bạn không?'],
        [-1, 'Một bạn trong nhóm lắng nghe. Minh vẫn có thể tìm sự hỗ trợ nếu cần.'],
      ],
      7,
    ),
    scene(
      5,
      'Nhờ cô hỗ trợ',
      'effect',
      1,
      [
        [0, 23, 80],
        [2, 78, 94],
      ],
      [
        [
          -1,
          'Minh tìm cô giáo và được hỗ trợ tham gia một nhóm khác. Tìm người giúp đỡ là một cách bảo vệ bản thân.',
        ],
      ],
      7,
    ),
    scene(
      6,
      'Đứng một mình',
      'effect',
      1,
      [[0, 25, 78]],
      [
        [
          -1,
          'Minh vẫn thấy buồn. Bạn ấy không có lỗi khi bị gạt ra ngoài và có thể tìm một người đáng tin để chia sẻ.',
        ],
      ],
      7,
    ),
    scene(7, 'Cùng suy ngẫm', 'end', 2, [[0, 19, 82]], [[-1, 'Minh có thể đang cảm thấy thế nào?']]),
  ]
  s[2].question = 'Nếu là Minh, bạn sẽ làm gì?'
  s[2].options = [
    'Nói mình thấy buồn và hỏi xem có thể tham gia không.',
    'Tìm một nhóm khác hoặc nhờ cô giáo hỗ trợ.',
    'Im lặng và đứng một mình.',
  ].map((text, i) => ({ text, to: i + 4 }))
  return {
    title: 'Một chỗ ngồi trong nhóm',
    scenes: s,
    guide: [
      'Hôm nay có một câu chuyện về một bạn bị gạt ra khỏi nhóm. Con có muốn nói về câu chuyện đó không?',
      'Theo con, Minh có thể cảm thấy thế nào? Nếu một bạn muốn giúp Minh thì bạn ấy có thể làm gì?',
      'Nếu con hoặc một người bạn gặp chuyện như vậy, có ai mà con tin tưởng để tìm giúp đỡ không?',
    ],
  }
}
