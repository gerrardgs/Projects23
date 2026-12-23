# Making self-hosted LLM inference faster and cheaper

What to tune, in which order, when you run an open-weight model yourself. Settings use vLLM names from the [vLLM documentation](https://docs.vllm.ai/en/latest/), read on 2026-12-23. They change between releases, so check the documentation of your version. With a hosted API, only sections 1 and 2 apply.

## 1. Measure the two phases separately

- **Prefill** reads the prompt. It is limited by compute and decides the **time to first token** (TTFT).
- **Decode** writes one token at a time. It is limited by memory bandwidth and decides the **inter-token latency** (ITL).

Record TTFT, ITL, total latency (p50, p95, p99), tokens per second and cost per million tokens, at the real mix of prompt lengths, output lengths and concurrency. State targets first: a chat needs low TTFT and steady ITL, a nightly batch needs only throughput.

## 2. Cheapest gains first

1. Send less: shorter prompts, fewer retrieved passages, a limit on output length.
2. Use the smallest model that passes your evaluation, and route only hard cases to a larger one.
3. Put stable text (instructions, tools, examples) at the start and variable text at the end, so prefix caching can work.
4. Move work that is not urgent to batch.

## 3. The KV cache is the budget

Each running request keeps its attention keys and values in GPU memory, and that memory limits concurrency. [Paged attention](https://arxiv.org/abs/2309.06180) stores it in blocks to reduce waste; its authors report 2 to 4 times the throughput of the systems they compared at the same latency.

| Symptom | Try ([tuning guide](https://docs.vllm.ai/en/latest/configuration/optimization.html)) |
| :--- | :--- |
| Warnings that requests are preempted and recomputed | The KV cache is too small: raise `gpu_memory_utilization`, lower `max_num_seqs` or `max_num_batched_tokens`, or use more GPUs |
| Out of memory at start | Lower `max_model_len` to what you need, use a quantised model, or shard it |
| Uneven token stream when long prompts arrive | Chunked prefill with a smaller `max_num_batched_tokens`, which favours ITL |
| Slow first token | A larger `max_num_batched_tokens`, which favours TTFT; prefix caching; shorter prompts |
| The model does not fit on one GPU | `tensor_parallel_size` within a machine. Synchronisation costs time, so do not add GPUs without measuring |

## 4. Techniques and their limits

- **[Prefix caching](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching.html)** reuses work for an identical beginning of the prompt. It shortens prefill, not decode, so it helps long shared prompts and does little for long answers. One changed character near the start cancels it. In multi-tenant systems, consider whether response timing could reveal another tenant's prompt.
- **[Quantisation](https://docs.vllm.ai/en/latest/features/quantization/)** trades precision for a smaller memory footprint. Run your own evaluation afterwards, including long inputs, your languages and structured output.
- **[Speculative decoding](https://docs.vllm.ai/en/latest/features/speculative_decoding/)** proposes several tokens cheaply and lets the main model verify them. The [original method](https://arxiv.org/abs/2211.17192) does not change the output distribution. It mainly helps at low to medium load; test it at your peak, where the gain can shrink.

## 5. Procedure

1. Record a baseline with a fixed load test, model revision, engine version and hardware.
2. Change one setting. Run the same load and the same quality evaluation.
3. Keep it only if the target metric improves and quality stays within the agreed limit.
4. Find the load at which latency breaks, and scale out before it. Scale on queue length or running requests: GPU utilisation can read high long before real saturation.
5. Repeat after every change of engine, model or hardware. Published speed-ups come from other workloads and are not a forecast for yours.
