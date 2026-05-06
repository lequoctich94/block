import 'dotenv/config';
import { db } from './client';
import {
  users,
  postKinds,
  posts,
  postTranslations,
  categories,
  categoryTranslations,
  tags,
  tagTranslations,
  postCategories,
  postTags,
  fictionChapters,
  fictionChapterTranslations,
} from './schema';
import bcrypt from 'bcrypt';

async function seed() {
  console.log('🌱 Starting seed...');

  try {
    // 1. Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const [admin] = await db
      .insert(users)
      .values({
        username: 'admin',
        email: 'admin@blockkhoahoc.com',
        passwordHash: hashedPassword,
        role: 'admin',
        bio: 'Administrator of Block Khoa Hoc',
      })
      .returning();

    console.log('✅ Created admin user');

    await db.insert(postKinds).values([
      {
        slug: 'science',
        labelVi: 'Khoa học',
        labelEn: 'Science',
        supportsChapters: false,
        supportsDifficulty: true,
        sortOrder: 10,
        isActive: true,
      },
      {
        slug: 'fiction',
        labelVi: 'Viễn tưởng',
        labelEn: 'Fiction',
        supportsChapters: true,
        supportsDifficulty: false,
        sortOrder: 20,
        isActive: true,
      },
    ]);
    console.log('✅ Created post kinds');

    // 2. Create categories
    const [scienceCategory] = await db
      .insert(categories)
      .values({
        slug: 'physics-computing',
        type: 'science',
      })
      .returning();

    const [fictionCategory] = await db
      .insert(categories)
      .values({
        slug: 'hard-sci-fi',
        type: 'fiction',
      })
      .returning();

    // Category translations
    await db.insert(categoryTranslations).values([
      {
        categoryId: scienceCategory.id,
        language: 'vi',
        name: 'Vật Lý & Máy Tính',
        description: 'Giải thích các khái niệm vật lý bằng ngôn ngữ IT',
      },
      {
        categoryId: scienceCategory.id,
        language: 'en',
        name: 'Physics & Computing',
        description: 'Explaining physics concepts using IT language',
      },
      {
        categoryId: fictionCategory.id,
        language: 'vi',
        name: 'Khoa Học Viễn Tưởng',
        description: 'Các tác phẩm truyện viễn tưởng',
      },
      {
        categoryId: fictionCategory.id,
        language: 'en',
        name: 'Hard Sci-Fi',
        description: 'Science fiction stories',
      },
    ]);

    console.log('✅ Created categories');

    // 3. Create tags
    const [tag1] = await db.insert(tags).values({ slug: 'quantum-computing' }).returning();
    const [tag2] = await db.insert(tags).values({ slug: 'ai' }).returning();
    const [tag3] = await db.insert(tags).values({ slug: 'space' }).returning();

    await db.insert(tagTranslations).values([
      { tagId: tag1.id, language: 'vi', name: 'Máy Tính Lượng Tử' },
      { tagId: tag1.id, language: 'en', name: 'Quantum Computing' },
      { tagId: tag2.id, language: 'vi', name: 'Trí Tuệ Nhân Tạo' },
      { tagId: tag2.id, language: 'en', name: 'Artificial Intelligence' },
      { tagId: tag3.id, language: 'vi', name: 'Không Gian' },
      { tagId: tag3.id, language: 'en', name: 'Space' },
    ]);

    console.log('✅ Created tags');

    // 4. Create science post
    const [sciencePost] = await db
      .insert(posts)
      .values({
        slug: 'quantum-computing-explained',
        type: 'science',
        status: 'published',
        authorId: admin.id,
        publishedAt: new Date(),
      })
      .returning();

    await db.insert(postTranslations).values([
      {
        postId: sciencePost.id,
        language: 'vi',
        title: 'Máy Tính Lượng Tử: Giải Thích Bằng Code',
        excerpt: 'Khám phá thế giới lượng tử thông qua lăng kính lập trình',
        content: `# Máy Tính Lượng Tử: Giải Thích Bằng Code

## Giới Thiệu

Máy tính lượng tử không chỉ là tương lai của công nghệ, mà còn là một cách hoàn toàn mới để suy nghĩ về tính toán.

\`\`\`python
# Quantum state representation
class QuantumState:
    def __init__(self, qubits):
        self.qubits = qubits
        self.superposition = True
\`\`\`

## Kết Luận

Máy tính lượng tử mở ra những khả năng mới trong tính toán.`,
        metaTitle: 'Máy Tính Lượng Tử - Block Khoa Hoc',
        metaDescription: 'Giải thích máy tính lượng tử bằng ngôn ngữ lập trình',
        readingTime: 5,
        difficultyLevel: 'intermediate',
      },
      {
        postId: sciencePost.id,
        language: 'en',
        title: 'Quantum Computing Explained Through Code',
        excerpt: 'Exploring the quantum world through the lens of programming',
        content: `# Quantum Computing Explained Through Code

## Introduction

Quantum computing is not just the future of technology, but a completely new way to think about computation.

\`\`\`python
# Quantum state representation
class QuantumState:
    def __init__(self, qubits):
        self.qubits = qubits
        self.superposition = True
\`\`\`

## Conclusion

Quantum computing opens up new possibilities in computation.`,
        metaTitle: 'Quantum Computing - Block Khoa Hoc',
        metaDescription: 'Explaining quantum computing through programming language',
        readingTime: 5,
        difficultyLevel: 'intermediate',
      },
    ]);

    // Link post to category and tags
    await db.insert(postCategories).values({
      postId: sciencePost.id,
      categoryId: scienceCategory.id,
    });

    await db.insert(postTags).values([
      { postId: sciencePost.id, tagId: tag1.id },
      { postId: sciencePost.id, tagId: tag2.id },
    ]);

    console.log('✅ Created science post');

    // 5. Create fiction story
    const [fictionPost] = await db
      .insert(posts)
      .values({
        slug: 'the-quantum-traveler',
        type: 'fiction',
        status: 'published',
        authorId: admin.id,
        publishedAt: new Date(),
      })
      .returning();

    await db.insert(postTranslations).values([
      {
        postId: fictionPost.id,
        language: 'vi',
        title: 'Người Du Hành Lượng Tử',
        excerpt: 'Câu chuyện về một nhà khoa học khám phá đa vũ trụ',
        content: `# Người Du Hành Lượng Tử

## Chương 1: Khởi Đầu

Tiếng máy tính lượng tử kêu rền rĩ trong phòng thí nghiệm. Tiến sĩ Linh nhìn vào màn hình, nơi các qubit đang dao động giữa các trạng thái.

"Chúng ta đã làm được rồi," cô thì thầm.

## Chương 2: Bước Nhảy

Lần đầu tiên trong lịch sử, con người có thể du hành giữa các vũ trụ song song.`,
        metaTitle: 'Người Du Hành Lượng Tử - Block Khoa Hoc',
        metaDescription: 'Truyện viễn tưởng về du hành lượng tử',
        readingTime: 10,
      },
      {
        postId: fictionPost.id,
        language: 'en',
        title: 'The Quantum Traveler',
        excerpt: 'A story about a scientist exploring the multiverse',
        content: `# The Quantum Traveler

## Chapter 1: The Beginning

The quantum computer hummed in the laboratory. Dr. Linh looked at the screen, where qubits oscillated between states.

"We did it," she whispered.

## Chapter 2: The Jump

For the first time in history, humans could travel between parallel universes.`,
        metaTitle: 'The Quantum Traveler - Block Khoa Hoc',
        metaDescription: 'Science fiction about quantum travel',
        readingTime: 10,
      },
    ]);

    // Create fiction chapters
    const [chapter1] = await db
      .insert(fictionChapters)
      .values({
        postId: fictionPost.id,
        chapterNumber: 1,
        slug: 'chapter-1',
      })
      .returning();

    await db.insert(fictionChapterTranslations).values([
      {
        chapterId: chapter1.id,
        language: 'vi',
        title: 'Chương 1: Khởi Đầu',
        content: `# Chương 1: Khởi Đầu

Tiếng máy tính lượng tử kêu rền rĩ trong phòng thí nghiệm. Tiến sĩ Linh nhìn vào màn hình, nơi các qubit đang dao động giữa các trạng thái.

"Chúng ta đã làm được rồi," cô thì thầm.

Đây là khoảnh khắc mà cô đã chờ đợi suốt 10 năm.`,
      },
      {
        chapterId: chapter1.id,
        language: 'en',
        title: 'Chapter 1: The Beginning',
        content: `# Chapter 1: The Beginning

The quantum computer hummed in the laboratory. Dr. Linh looked at the screen, where qubits oscillated between states.

"We did it," she whispered.

This was the moment she had been waiting for 10 years.`,
      },
    ]);

    // Link fiction to category and tags
    await db.insert(postCategories).values({
      postId: fictionPost.id,
      categoryId: fictionCategory.id,
    });

    await db.insert(postTags).values([
      { postId: fictionPost.id, tagId: tag1.id },
      { postId: fictionPost.id, tagId: tag3.id },
    ]);

    console.log('✅ Created fiction story');

    console.log('🎉 Seed completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .then(() => {
      console.log('✅ Seed script finished');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seed script failed:', error);
      process.exit(1);
    });
}

export { seed };
