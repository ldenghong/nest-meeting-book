import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * 权限实体
 */
@Entity({
  name: 'permissions',
})
export class Permission {
  @ApiProperty({ description: '权限 id', example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: '权限代码', example: 'ddd' })
  @Column({
    length: 20,
    comment: '权限代码',
  })
  code: string;

  @ApiProperty({ description: '权限描述', example: '示例权限' })
  @Column({
    length: 100,
    comment: '权限描述',
  })
  description: string;
}
