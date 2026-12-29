---
title: LeRobot 工程实践
description: 基于 LeRobot 扩展多模态采集、FR3 实机控制、标定与回放诊断。
publishedAt: 2024-11-20
status: 基于开源框架的系统集成
tech: [LeRobot, FR3, Calibration, Data Quality, MuJoCo]
relatedPosts: [2024-11-20-lerobot]
---

我把遥操作、夹爪控制和回放工具接入同一套工作流，先在 MuJoCo 检查控制逻辑，再到实机上核对观测、动作和时间戳。训练和部署共用的检查项包括相机视角、动作语义和模型权重。

这些工作是基于 LeRobot 的项目扩展，未必已合入社区主线。
