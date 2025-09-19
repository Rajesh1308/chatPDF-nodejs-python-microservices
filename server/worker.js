import { InferenceClient } from "@huggingface/inference";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "langchain/text_splitter";
import { QdrantClient } from "@qdrant/js-client-rest";
import { QdrantVectorStore } from "@langchain/qdrant";
import { Worker } from "bullmq";

const client = new InferenceClient({ apiKey: process.env.HUGGINGFACE_API_KEY });

const embeddings = {
  embedQuery: async (text) => {
    const response = await client.textEmbedding({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: [text],
    });
    return response.data[0].embedding;
  },
  embedDocuments: async (texts) => {
    const response = await client.textEmbedding({
      model: "sentence-transformers/all-MiniLM-L6-v2",
      inputs: texts,
    });
    return response.data.map((item) => item.embedding);
  },
};

const worker = new Worker(
  "file-upload-queue",
  async (job) => {
    if (job.name === "file-ready") {
      console.log("Job data:", job.data);
      const pdfPath = job.data.path;

      const loader = new PDFLoader(pdfPath);
      const docs = await loader.load();
      console.log("First page:", docs[0]);

      const splitter = new RecursiveCharacterTextSplitter({
        chunkSize: 1000,
        chunkOverlap: 200,
      });
      const splitDocs = await splitter.splitDocuments(docs);
      console.log("Split into chunks:", splitDocs.length);

      const qdrantClient = new QdrantClient({ url: "http://localhost:6333" });
      console.log("Started embedding...");
      const vectorStore = await QdrantVectorStore.fromDocuments(
        splitDocs,
        embeddings,
        {
          client: qdrantClient,
          collectionName: "pdf-collection",
        }
      );
      console.log("✅ All docs stored in vector store");
    }
  },
  {
    concurrency: 100,
    connection: {
      host: "localhost",
      port: 6379,
    },
  }
);
